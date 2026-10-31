// La sauvegarde (outils/sauvegarde/, bug du 23 octobre 2026 : « tout ce que j'ai enregistré depuis 3 jours s'est effacé » —
// le document users/{uid} avait atteint la limite de 1 Mio de Firestore, chaque écriture était refusée, l'app ne gardait les
// changements qu'en mémoire et le rechargement ramenait la version du serveur). Un Firestore simulé, fidèle sur ce qui compte
// ici : un document de plus de 1 Mio refusé (le message de Firestore), une valeur undefined refusée, les transactions rejouées,
// l'écoute ; la copie de secours dans le vrai IndexedDB du navigateur (elle survit au rechargement de la page).
//   1. l'incident rejoué (sans compression) : l'écriture refusée, le bandeau, la copie de secours ; puis la page rechargée,
//      la copie revient, part compressée, le serveur a tout, la copie s'efface ;
//   2. les carnets compressés : rien sous 450 Ko, au-delà les carnets d'au moins 20 trades ; relus à l'identique ;
//   3. un autre appareil d'avant (des trades écrits à côté de la chaîne) et d'après (une chaîne neuve) : rien ne se perd ;
//   4. undefined ne bloque plus l'écriture ; 5. une chaîne illisible n'est jamais réécrite ; 6. le document de Hichem
//      (before30, l'écriture champ par champ) ; 7. la vue lecture seule de l'admin n'écrit jamais dans le compte de l'admin ;
//   8. récupérer depuis une copie ; 9. le bandeau « presque plein » ; 10. l'admin lit la taille stockée ; 11. la page fermée
//      pendant qu'une écriture est en route (la copie la garde ; l'écriture qui aboutit l'efface) ; 12. un changement fait
//      pendant qu'une écriture est en route n'est jamais annulé par la suivante (la base figée au départ de l'écriture).
//   node sauvegarde.mjs [largeur hauteur]
import {ouvrir} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8486,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
const att=ms=>p.waitForTimeout(ms);
const ATTENDUES=/carnet illisible|Save error|chargement, écriture refusée|suivi non enregistré/;

// ── Le Firestore simulé (réinstallé après chaque rechargement, avec la base gardée côté Node) ──
const INSTALLER=(etat)=>{
  window.__trades=(n,seed,j0)=>{const L=[];let s=seed;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};
    for(let i=0;i<n;i++){const j=j0+Math.floor(i/30), d='2026-'+(j>30?'10':'09')+'-'+String(j>30?j-30:j).padStart(2,'0'), h=9+Math.floor((i%30)/6), m=(i%6)*9+Math.floor(r()*8);
      const e=21000+Math.round(r()*800)*.25, sens=r()<.5?'L':'S', q=1+Math.floor(r()*3), pts=Math.round((r()-.45)*40)*.25;
      L.push({id:String(4637000000+seed*100000+i*2)+'-'+String(4637000001+seed*100000+i*2),sym:'MNQZ6',qty:q,sens,ent:e,sor:sens==='L'?e+pts:e-pts,
        brut:Math.round(pts*2*q*100)/100,date:d,t0:String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+':'+String(Math.floor(r()*60)).padStart(2,'0'),
        t1:String(h).padStart(2,'0')+':'+String(Math.min(59,m+3)).padStart(2,'0')+':'+String(Math.floor(r()*60)).padStart(2,'0'),sec:60+Math.floor(r()*400),o:'x',note:i%97===0?'Entrée après l’annonce — « prudence » 🚀':undefined})}
    return JSON.parse(JSON.stringify(L))};
  const db=etat?JSON.parse(etat):{}, ecoutes=[], clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const cle=a=>a.filter(x=>typeof x==='string').join('/'), ref=(_,...a)=>({path:cle(a)});
  const snap=(path,pend)=>({exists:()=>db[path]!==undefined,data:()=>clone(db[path]),metadata:{hasPendingWrites:!!pend,fromCache:false},id:path.split('/').pop()});
  const F={coupe:false,refus:null,ecr:0,refuses:0,tx:0};
  const enc=new TextEncoder(), oct=s=>enc.encode(s).length;
  const taille=v=>v===null?1:typeof v==='string'?oct(v)+1:typeof v==='number'?8:typeof v==='boolean'?1
    :Array.isArray(v)?v.reduce((s,x)=>s+taille(x),0):typeof v==='object'?Object.keys(v).reduce((s,k)=>s+oct(k)+1+taille(v[k]),0):0;
  const tailleDoc=(path,d)=>oct('projects/demo/databases/(default)/documents/'+path)+1+32+taille(d);
  // Comme Firestore : une valeur undefined (à n'importe quelle profondeur) refuse l'écriture entière.
  const indefini=(v,ch)=>{if(v===undefined)return ch||'(racine)';if(v&&typeof v==='object'){for(const k of Object.keys(v)){const r=indefini(v[k],(ch?ch+'.':'')+k);if(r)return r}}return ''};
  const verifier=(path,v)=>{const u=indefini(v);if(u)throw Object.assign(new Error('Function setDoc() called with invalid data. Unsupported field value: undefined (found in field '+u+' in document '+path+')'),{code:'invalid-argument'})};
  const limite=(path,d)=>{const t=tailleDoc(path,d);if(t>1048576){F.refuses++;throw Object.assign(new Error('Document \'projects/demo/databases/(default)/documents/'+path+'\' cannot be written because its size ('+t.toLocaleString('en-US')+' bytes) exceeds the maximum allowed size of 1,048,576 bytes.'),{code:'invalid-argument'})}};
  const notifier=path=>{if(F.coupe)return;ecoutes.filter(e=>e.path===path&&e.actif).forEach(e=>setTimeout(()=>e.cb(snap(path)),5))};
  const appliquer=(d,champs)=>{Object.keys(champs).forEach(k=>{const v=champs[k];if(v&&v.__inc)d[k]=(Number(d[k])||0)+v.__inc;else if(v&&v.__suppr)delete d[k];else d[k]=clone(v)})};
  const fbTx={
    doc:ref,
    async runTransaction(_,fn){
      F.tx++;
      for(let essai=0;essai<5;essai++){
        const lus={};let ecrit=null;
        // set (l'écriture entière) et update (un champ : les notifications, jdNotifsEcrire), comme le vrai SDK.
        const t={async get(r){lus[r.path]=JSON.stringify(db[r.path]);return snap(r.path)},set(r,v){verifier(r.path,v);ecrit=[r.path,clone(v)]},
          update(r,v){verifier(r.path,v);const d=clone(db[r.path])||{};appliquer(d,v);ecrit=[r.path,d]}};
        const res=await fn(t);
        if(Object.keys(lus).some(k=>JSON.stringify(db[k])!==lus[k]))continue;
        if(F.refus)throw F.refus;
        if(ecrit){limite(ecrit[0],ecrit[1]);db[ecrit[0]]=ecrit[1];F.ecr++;notifier(ecrit[0])}
        return res;
      }
      throw Object.assign(new Error('Transaction aborted'),{code:'aborted'});
    },
    // Une collection (les messages, les publications) : une liste vide ; un document : son instantané.
    onSnapshot(r,cb){if(r.path.split('/').length%2){setTimeout(()=>cb({size:0,empty:true,docs:[],forEach(){},docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}}),5);return ()=>{}}
      const e={path:r.path,cb,actif:true};ecoutes.push(e);setTimeout(()=>cb(snap(r.path)),5);return ()=>{e.actif=false}},
    async updateDoc(r,champs){
      if(F.refus)throw F.refus;
      verifier(r.path,champs);
      const d=clone(db[r.path])||{};appliquer(d,champs);limite(r.path,d);db[r.path]=d;F.ecr++;
      ecoutes.filter(e=>e.path===r.path&&e.actif).forEach(e=>setTimeout(()=>e.cb(snap(r.path,true)),1));
    },
    increment:n=>({__inc:n})
  };
  window.__fs=Object.assign(F,{db,ecoutes,taille:path=>tailleDoc(path,db[path]),
    autre(f){const d=clone(db['users/moi']);f(d);d._v=(Number(d._v)||0)+1;db['users/moi']=d;notifier('users/moi')}});
  window.fbDb={};window.fbTx=fbTx;
  window.fbFns=Object.assign({},window.fbFns||{},{doc:ref,collection:(_,...a)=>({path:cle(a)}),query:c=>({path:c.path}),orderBy:()=>0,limit:()=>0,where:()=>0,
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {size:l.length,empty:!l.length,docs:l.map(([id,v])=>({id,data:()=>clone(v)})),forEach:f=>l.forEach(([id,v])=>f({id,data:()=>clone(v)}))}},
    async getDoc(r){return snap(r.path)},
    async setDoc(r,v,o){
      if(F.refus)throw F.refus;
      verifier(r.path,v);
      let d;if(o&&(o.merge||o.mergeFields)){d=clone(db[r.path])||{};appliquer(d,v)}else d=clone(v);
      limite(r.path,d);db[r.path]=d;F.ecr++;notifier(r.path)},
    async addDoc(c,v){const id='a'+Math.random().toString(36).slice(2,8);db[c.path+'/'+id]=clone(v);return {id}},async deleteDoc(r){delete db[r.path]},
    async updateDoc(r,c){return fbTx.updateDoc(r,c)},increment:n=>({__inc:n}),deleteField:()=>({__suppr:1}),
    FieldPath:function(k){this.k=k},
    onSnapshot:fbTx.onSnapshot,runTransaction:fbTx.runTransaction,signOut:async()=>{}});
};
// ── Les données : un trader aux carnets lourds (la synchro Tradovate, des comptes copiés) ──
const DONNEES=()=>{
  const jour=(date,pl)=>({date,pl,status:'validated',validated:true,notes:'Séance du '+date,sessions:[],score:7,plages:[]});
  const comptes={};
  for(let i=0;i<7;i++){
    const k='APX-'+(i+1)+'-C';
    comptes[k]={propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',createdAt:'2026-09-01',displayName:'Apex 50K #'+(i+1),
      challenge:{target:3000,days:[jour('2026-10-19',220),jour('2026-10-20',-140)],tv:{frais:1.3,trades:window.__trades(950,i+3,2)}},funded:{target:250,days:[]}};
  }
  return {onboarded:true,__email:'eyniss.bouzned@gmail.com',_v:12,rules:{challenge:[],funded:[]},setup:{instrument:'NQ',clipSize:2},
    accounting:{months:[],expenses:[{id:'e1',date:'2026-10-01',propfirm:'Apex Trader Funding',account:'APX-1-C',price:149,comment:''},{id:'e2',date:'2026-10-02',propfirm:'Apex Trader Funding',account:'APX-2-C',price:149,comment:''}],payouts:[]},
    accounts:comptes};
};
const installer=async etat=>{await p.evaluate(INSTALLER,etat||null)};
const entrer=async email=>{await p.evaluate(async e=>{await enterApp({uid:'moi',email:e,displayName:''});await new Promise(r=>setTimeout(r,700))},email||'eyniss.bouzned@gmail.com');
  await p.evaluate(()=>{const o=document.getElementById('boot-overlay');if(o)o.style.display='none';document.getElementById('login-overlay').style.display='none'})};
// Les copies de secours : IndexedDB (une écriture refusée) et localStorage (la page qui se cache ou se ferme).
const copies=()=>p.evaluate(()=>new Promise(ok=>{
  const ls=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.indexOf('jd-secours:')===0){try{const o=JSON.parse(localStorage.getItem(k));ls.push({id:o.id,uid:o.uid,raison:o.raison,n:o.z.length,ls:1})}catch(_){}}}
  const r=indexedDB.open('minotor-secours',1);r.onupgradeneeded=()=>r.result.createObjectStore('copies',{keyPath:'id'});
  r.onsuccess=()=>{const t=r.result.transaction('copies','readonly').objectStore('copies').getAll();t.onsuccess=()=>ok(t.result.map(x=>({id:x.id,uid:x.uid,raison:x.raison,n:x.data.length})).concat(ls));t.onerror=()=>ok(ls)};r.onerror=()=>ok(ls)}));
const etatDb=()=>p.evaluate(()=>JSON.stringify(__fs.db));
const recharger=async(etat,email,avant)=>{
  await p.reload();await att(900);
  await p.waitForFunction(()=>{const o=document.getElementById('boot-overlay');return !o||o.classList.contains('hidden')},null,{timeout:16000}).catch(()=>{});
  await installer(etat);if(avant)await p.evaluate(avant);await entrer(email);
};

// ═══ 1. L'incident rejoué : sans compression (comme avant ce correctif), l'écriture est refusée ═══
await p.evaluate(INSTALLER,null);
await p.evaluate(D=>{__fs.db['users/moi']=(new Function('return ('+D+')()'))()},DONNEES.toString());
const t0=await p.evaluate(()=>__fs.taille('users/moi'));
ok(t0>800*1024&&t0<1048576,'le document de départ pèse '+Math.round(t0/1024)+' Ko : sous la limite, comme le 20 octobre');
await p.evaluate(()=>{SAU.seuil=Infinity});                     // l'app d'avant : jamais de compression
await entrer();
await att(300);
// La synchro Tradovate apporte l'historique d'un compte : 1 400 trades de plus (et une séance), le document dépasse 1 Mio.
await p.evaluate(()=>{const d=getUserData(), pd=d.accounts['APX-1-C'].challenge;
  pd.tv.trades=pd.tv.trades.concat(__trades(1400,91,8));pd.days.push({date:'2026-10-21',pl:510,status:'validated',validated:true,notes:'La séance du 21 : à ne pas perdre',sessions:[],score:8,plages:[]});
  saveUserData(d)});
await att(1600);
let r=await p.evaluate(()=>({refuses:__fs.refuses,echec:SAU.echec&&SAU.echec.r,bandeau:!!document.querySelector('#sau-b:not([hidden])'),
  txt:(document.querySelector('#sau-b')||{}).textContent||'',dbJours:__fs.db['users/moi'].accounts['APX-1-C'].challenge.days.length,
  alerte:(document.querySelector('.jda-ov .jda-t')||{}).textContent||''}));
ok(r.refuses>=1&&r.echec==='gros','l’écriture est refusée : le document dépasse 1 Mio ('+r.refuses+' refus, raison « '+r.echec+' »)');
ok(r.dbJours===2,'le serveur n’a pas la séance du 21 (c’est l’incident)');
ok(r.bandeau&&/pas encore enregistrés/.test(r.txt)&&/taille maximale/.test(r.txt)&&/gardés sur cet appareil/.test(r.txt)&&/Réessayer/.test(r.txt),'le bandeau le dit et reste : « '+r.txt.slice(0,150)+'… »');
let C=await copies();
ok(C.length===1&&C[0].uid==='moi'&&C[0].raison==='gros','la copie de secours est dans IndexedDB ('+JSON.stringify(C.map(c=>c.raison+' '+Math.round(c.n/1024)+' Ko'))+')');
const tip=await p.evaluate(()=>{const s=document.querySelector('#sau-b [data-tip]');return s?s.getAttribute('data-tip'):''});
ok(/exceeds the maximum allowed size/.test(tip),'la bulle porte le message exact de Firestore');
ok(await p.evaluate(()=>!document.querySelector('#sau-b [title]')),'aucune bulle title');
// La fenêtre de l'échec (une fois par visite) se ferme ; « Réessayer » refuse encore (toujours sans compression) : le bandeau reste.
const fen=await p.evaluate(()=>(document.querySelector('.jda-ov')||{}).textContent||'');
ok(/gardes? tes changements sur cet appareil|garde tes changements sur cet appareil/.test(fen),'la fenêtre de l’échec dit que les changements sont gardés sur l’appareil');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await att(500);
await p.screenshot({path:'shots/sauvegarde_bandeau_'+W+'.png'});
await p.click('#sau-b .sau-btn');await att(1300);
ok(await p.evaluate(()=>!!document.querySelector('#sau-b:not([hidden])')),'Réessayer : refusé encore, le bandeau reste');
if(W<=560){const bb=await p.evaluate(()=>{const b=document.querySelector('#sau-b').getBoundingClientRect(),x=document.querySelector('#sau-b .sau-btn').getBoundingClientRect();return {l:b.left,r:b.right,bh:x.height}});
  ok(bb.l>=8&&bb.r<=W-8&&bb.bh>=40,'au téléphone : le bandeau tient dans l’écran, son bouton fait 40 px ('+JSON.stringify(bb)+')')}
// La page est rechargée (l'app à jour) : le serveur a toujours la version d'avant, la copie revient et part, compressée.
const avant=await etatDb();
await recharger(avant);
await att(3300);
r=await p.evaluate(()=>{const d=getUserData(),pd=d.accounts['APX-1-C'].challenge,db=__fs.db['users/moi'],tv=db.accounts['APX-1-C'].challenge.tv;
  return {n:pd.tv.trades.length,j21:pd.days.some(x=>x.date==='2026-10-21'&&/ne pas perdre/.test(x.notes)),dbJ21:db.accounts['APX-1-C'].challenge.days.some(x=>x.date==='2026-10-21'),
    tz:typeof tv.tz==='string',tn:tv.tn,plain:Array.isArray(tv.trades),taille:__fs.taille('users/moi'),echec:!!SAU.echec,
    bandeau:!!document.querySelector('#sau-b:not([hidden])'),alerte:[...document.querySelectorAll('.jda-ov')].map(x=>x.textContent).join(' | ')}});
ok(r.n===950+1400&&r.j21,'au rechargement, la copie revient : 2 350 trades et la séance du 21 ('+r.n+')');
ok(r.dbJ21&&r.tz&&r.tn===2350&&!r.plain,'elle part, compressée : le serveur a la séance du 21 et le carnet en une chaîne ('+r.tn+' trades)');
ok(r.taille<600*1024,'le document stocké pèse '+Math.round(r.taille/1024)+' Ko (plus de 1 024 Ko en clair)');
ok(!r.echec&&!r.bandeau,'plus d’échec, plus de bandeau');
ok(/sont revenus/.test(r.alerte),'une fenêtre le dit : « '+r.alerte.slice(0,120)+'… »');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await att(800);
C=await copies();
ok(C.length===0,'la copie de secours s’efface une fois les données au serveur ('+C.length+')');

// ═══ 2. Les carnets compressés : relus à l'identique, au chargement et par un autre appareil ═══
r=await p.evaluate(()=>{
  const lu=jdLu(JSON.parse(JSON.stringify(__fs.db['users/moi']))), d=getUserData(), K=Object.keys(d.accounts);
  return {egal:K.every(k=>JSON.stringify(lu.accounts[k].challenge.tv.trades)===JSON.stringify(d.accounts[k].challenge.tv.trades)),
    emoji:d.accounts['APX-1-C'].challenge.tv.trades.some(t=>/🚀/.test(t.note||'')),
    tous:K.every(k=>typeof __fs.db['users/moi'].accounts[k].challenge.tv.tz==='string')}});
ok(r.egal&&r.emoji,'chaque carnet relu du serveur est identique à celui de la mémoire (accents et emoji compris)');
ok(r.tous,'au-delà de 450 Ko, chaque carnet d’au moins 20 trades part compressé');
r=await p.evaluate(()=>{const doc={accounts:{A:{challenge:{tv:{trades:__trades(300,5,1)}}},B:{challenge:{tv:{trades:__trades(5,6,1)}}}}};
  const w=sauPourEcrire(doc);return {petitClair:Array.isArray(w.accounts.A.challenge.tv.trades)&&!w.accounts.A.challenge.tv.tz,
    gros:(()=>{const g={accounts:{A:{challenge:{tv:{trades:__trades(4000,7,1)}}},B:{challenge:{tv:{trades:__trades(5,6,1)}}}}};const x=sauPourEcrire(g);
      return typeof x.accounts.A.challenge.tv.tz==='string'&&Array.isArray(x.accounts.B.challenge.tv.trades)})()}});
ok(r.petitClair,'un petit document (sous 450 Ko) s’écrit comme avant, en clair');
ok(r.gros,'un carnet de moins de 20 trades reste en clair');
// Le chargement d'un document compressé (une autre page, un autre appareil) : loadUserDataFromCloud déballe.
r=await p.evaluate(async()=>{const x=await loadUserDataFromCloud('moi','eyniss.bouzned@gmail.com');const d=getUserData();
  return Object.keys(d.accounts).every(k=>JSON.stringify(x.accounts[k].challenge.tv.trades)===JSON.stringify(d.accounts[k].challenge.tv.trades)&&x.accounts[k].challenge.tv.tz===undefined)});
ok(r,'le chargement déballe chaque carnet (rien de la chaîne ne reste en mémoire)');

// ═══ 3. Les autres appareils ═══
// Un appareil d'avant ce correctif : il ajoute un trade à côté de la chaîne (il ne la connaît pas) — rien ne se perd.
await p.evaluate(()=>__fs.autre(d=>{d.accounts['APX-2-C'].challenge.tv.trades=[{id:'ancien-1',sym:'MNQZ6',qty:1,sens:'L',ent:21000,sor:21004,brut:8,date:'2026-10-22',t0:'15:31:00',t1:'15:33:00',sec:120,o:'x'}]}));
await att(600);
r=await p.evaluate(()=>{const T=getUserData().accounts['APX-2-C'].challenge.tv.trades;return {n:T.length,a:T.some(t=>t.id==='ancien-1'),der:T[T.length-1].id}});
ok(r.n===951&&r.a,'un appareil d’avant ajoute un trade à côté de la chaîne : il s’ajoute aux 950 ('+r.n+')');
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-3-C'].challenge.days.push({date:'2026-10-22',pl:90,status:'validated',validated:true,notes:'',sessions:[],score:6,plages:[]});saveUserData(d)});
await att(900);
r=await p.evaluate(()=>{const tv=__fs.db['users/moi'].accounts['APX-2-C'].challenge.tv;return {tz:typeof tv.tz==='string',plain:Array.isArray(tv.trades),n:tv.tn,
  lu:JSON.parse(sauLireZ(tv.tz)).some(t=>t.id==='ancien-1')}});
ok(r.tz&&!r.plain&&r.n===951&&r.lu,'l’écriture suivante remet tout dans la chaîne : 951 trades, plus rien à côté');
// Un appareil à jour : une chaîne neuve (des trades de plus) arrive par l'écoute.
await p.evaluate(()=>__fs.autre(d=>{const tv=d.accounts['APX-4-C'].challenge.tv;const L=JSON.parse(sauLireZ(tv.tz)).concat(__trades(40,77,22));
  tv.tz='z1:'+sauB64(fflate.deflateSync(fflate.strToU8(JSON.stringify(L))));tv.tn=L.length}));
await att(600);
ok(await p.evaluate(()=>getUserData().accounts['APX-4-C'].challenge.tv.trades.length===990),'une chaîne neuve d’un autre appareil arrive déballée (990 trades)');

// ═══ 4. undefined ne bloque plus l'écriture ═══
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-5-C'].foo=undefined;d.accounts['APX-5-C'].challenge.days[0].bar=undefined;d.accounts['APX-5-C'].note='écrite';saveUserData(d)});
await att(900);
r=await p.evaluate(()=>({note:__fs.db['users/moi'].accounts['APX-5-C'].note,foo:'foo' in __fs.db['users/moi'].accounts['APX-5-C'],echec:!!SAU.echec}));
ok(r.note==='écrite'&&!r.foo&&!r.echec,'une valeur undefined ne fait plus refuser le document : il part sans elle');

// ═══ 5. Une chaîne illisible n'est jamais réécrite ═══
await p.evaluate(()=>__fs.autre(d=>{d.accounts['APX-6-C'].challenge.tv.tz='z1:!!pas-du-base64!!';d.accounts['APX-6-C'].challenge.tv.tn=650}));
await att(600);
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-7-C'].challenge.days.push({date:'2026-10-22',pl:10,status:'validated',validated:true,notes:'',sessions:[],score:5,plages:[]});saveUserData(d)});
await att(900);
r=await p.evaluate(()=>({tz:__fs.db['users/moi'].accounts['APX-6-C'].challenge.tv.tz,mem:getUserData().accounts['APX-6-C'].challenge.tv.tz,
  j:__fs.db['users/moi'].accounts['APX-7-C'].challenge.days.length}));
ok(r.tz==='z1:!!pas-du-base64!!'&&r.mem===r.tz&&r.j===3,'une chaîne qu’on ne sait pas lire reste telle quelle, en mémoire et au serveur ; le reste s’écrit');
// (on la rend lisible pour la suite)
await p.evaluate(()=>__fs.autre(d=>{d.accounts['APX-6-C'].challenge.tv.tz=sauZ('x',__trades(650,8,2));}));await att(500);

// ═══ 6. Le document de Hichem : before30 et l'écriture champ par champ ═══
const b30={pockets:[{id:'p1',nom:'Épargne'}],moves:Array.from({length:40},(_,i)=>({id:'m'+i,montant:i*10,date:'2026-10-0'+(1+i%9)}))};
await p.evaluate(b=>__fs.autre(d=>{d.__email='hichemgff@gmail.com';d.before30=b}),b30);
const avantH=await etatDb();
await recharger(avantH,'hichemgff@gmail.com');
await p.evaluate(()=>{JD_SYNC.base=null;const d=getUserData();d.accounts['APX-1-C'].challenge.days.push({date:'2026-10-23',pl:75,status:'validated',validated:true,notes:'Hichem',sessions:[],score:6,plages:[]});saveUserData(d)});
await att(1000);
r=await p.evaluate(b=>{const db=__fs.db['users/moi'];return {b30:JSON.stringify(db.before30)===JSON.stringify(b),j:db.accounts['APX-1-C'].challenge.days.some(x=>x.notes==='Hichem'),
  tz:typeof db.accounts['APX-1-C'].challenge.tv.tz==='string',taille:__fs.taille('users/moi')}},b30);
ok(r.b30&&r.j&&r.tz,'le document de Hichem (écriture champ par champ) : la séance part, les carnets compressés, before30 intact');

// ═══ 7. La vue lecture seule de l'admin n'écrit jamais dans le compte de l'admin ═══
await p.evaluate(()=>{adminListe=[{uid:'u9',data:{__email:'membre@essai.fr',accounts:{'MEM-1-C':{propFirm:'Topstep',size:50000,phase:'challenge',state:'active',challenge:{target:3000,days:[]},funded:{days:[]}}},accounting:{expenses:[],payouts:[]}}}]});
const ecrAvant=await p.evaluate(()=>__fs.ecr);
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-2-C'].note='pendant la vue';saveUserData(d);adminOuvrirCompte('u9','MEM-1-C')});
await att(900);
r=await p.evaluate(e=>({ecr:__fs.ecr-e,mem:!!__fs.db['users/moi'].accounts['MEM-1-C'],note:__fs.db['users/moi'].accounts['APX-2-C'].note,vue:adminVueActive(),
  champs:jdSauverChamps(getUserData(),{notifs:{}})}),ecrAvant);
ok(r.vue&&r.ecr===0&&!r.mem&&r.note!=='pendant la vue','pendant la vue d’un membre : rien n’est écrit dans le compte de l’admin (ni ses données, ni celles du membre)');
ok(r.champs===false,'pendant la vue, une écriture de suivi (notifications) n’écrit rien non plus');
await p.evaluate(()=>__fs.autre(d=>{d.accounts['APX-3-C'].note='écrite ailleurs pendant la vue'}));await att(500);
await p.evaluate(()=>adminQuitterVue());await att(1100);
r=await p.evaluate(()=>({mem:!!__fs.db['users/moi'].accounts['MEM-1-C'],note:__fs.db['users/moi'].accounts['APX-2-C'].note,ailleurs:__fs.db['users/moi'].accounts['APX-3-C'].note,
  memLocal:getUserData().accounts['APX-3-C'].note}));
ok(!r.mem&&r.note==='pendant la vue','à la sortie de la vue, l’écriture qui attendait part, avec les données de l’admin');
ok(r.ailleurs==='écrite ailleurs pendant la vue'&&r.memLocal==='écrite ailleurs pendant la vue','ce qu’un autre appareil a écrit pendant la vue n’est pas perdu');

// ═══ 8. Récupérer depuis une copie ═══
const exportJSON=await p.evaluate(()=>JSON.stringify(getUserData()));
await p.evaluate(()=>{const d=getUserData(),pd=d.accounts['APX-3-C'].challenge;
  pd.days=pd.days.filter(x=>x.date!=='2026-10-20');pd.tv.trades=pd.tv.trades.slice(0,200);
  d.accounting.expenses=d.accounting.expenses.filter(x=>x.id!=='e2');
  d.accounts['APX-4-C'].challenge.days.push({date:'2026-10-23',pl:33,status:'validated',validated:true,notes:'après la copie',sessions:[],score:6,plages:[]});
  saveUserData(d)});
await att(900);
await p.evaluate(()=>{openSettings();});await att(700);
await p.evaluate(()=>{const e=document.getElementById('pf-s-data');if(e)e.scrollIntoView({block:'center'})});await att(300);
ok(await p.evaluate(()=>!!document.querySelector('.sau-pf .sau-imp input[type=file]')),'Mon profil → Mes données : « Récupérer depuis une copie »');
await p.setInputFiles('.sau-pf .sau-imp input[type=file]',{name:'minotor-mes-donnees-2026-10-23.json',mimeType:'application/json',buffer:Buffer.from(exportJSON)});
await att(700);
r=await p.evaluate(()=>(document.querySelector('.jda-ov')||{}).textContent||'');
ok(/Ajouter ce qui manque/.test(r)&&/1 séance/.test(r)&&/750 trades/.test(r)&&/1 ligne de comptabilité/.test(r),'la fenêtre dit ce que la copie apporte : « '+r.replace(/\s+/g,' ').slice(0,160)+' »');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});
await att(1200);
r=await p.evaluate(()=>{const d=getUserData(),pd=d.accounts['APX-3-C'].challenge;return {j20:pd.days.some(x=>x.date==='2026-10-20'),n:pd.tv.trades.length,
  e2:d.accounting.expenses.some(x=>x.id==='e2'),apres:d.accounts['APX-4-C'].challenge.days.some(x=>x.notes==='après la copie'),
  ordre:pd.days.map(x=>x.date).join(','),dbN:JSON.parse(sauLireZ(__fs.db['users/moi'].accounts['APX-3-C'].challenge.tv.tz)).length}});
ok(r.j20&&r.n===950&&r.e2,'ce qui manquait revient : la séance du 20, les 750 trades, la dépense ('+r.n+' trades)');
ok(r.apres,'rien de ce qui est venu après la copie n’est retiré');
ok(/2026-10-19,2026-10-20/.test(r.ordre),'la séance reprend sa place dans l’ordre des dates ('+r.ordre+')');
ok(r.dbN===950,'et part au serveur');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await att(400);
// La même copie une deuxième fois : rien ne manque.
await p.setInputFiles('.sau-pf .sau-imp input[type=file]',{name:'copie.json',mimeType:'application/json',buffer:Buffer.from(exportJSON)});await att(700);
r=await p.evaluate(()=>(document.querySelector('.jda-ov')||{}).textContent||'');
ok(/Rien ne manque/.test(r),'la même copie une seconde fois : « Rien ne manque »');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await att(400);
await p.setInputFiles('.sau-pf .sau-imp input[type=file]',{name:'x.json',mimeType:'application/json',buffer:Buffer.from('{pas du json')});await att(600);
ok(/ne se lit pas/.test(await p.evaluate(()=>(document.querySelector('.jda-ov')||{}).textContent||'')),'un fichier qui n’est pas une copie le dit');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click();closeSettings&&closeSettings()});await att(400);

// ═══ 9. Le bandeau « presque plein » ═══
await p.evaluate(()=>{SAU.taille=930*1024;SAU.echec=null;sauBandeau()});await att(300);
r=await p.evaluate(()=>({v:!!document.querySelector('#sau-b.att:not([hidden])'),t:(document.querySelector('#sau-b')||{}).textContent||''}));
ok(r.v&&/presque plein/.test(r.t)&&/930 Ko/.test(r.t),'à 85 % de la limite, le bandeau prévient ('+r.t.slice(0,80)+')');
await p.screenshot({path:'shots/sauvegarde_plein_'+W+'.png'});
await p.click('#sau-b .sau-x');await att(200);
ok(await p.evaluate(()=>!document.querySelector('#sau-b:not([hidden])')),'× le range pour la visite');

// ═══ 10. L'admin lit la taille stockée (pas la taille déballée) ═══
r=await p.evaluate(()=>{const raw=JSON.parse(JSON.stringify(__fs.db['users/moi'])), stock=new TextEncoder().encode(JSON.stringify(raw)).length;
  const d=sauLireStocke(raw), T=sauTailleDe(d), L=typeof admLecture==='function'?admLecture({uid:'moi',data:d}):null;
  return {stock,tot:T&&T.tot,adm:L&&L.taille,trades:L&&L.trades,deballe:Array.isArray(d.accounts['APX-1-C'].challenge.tv.trades)}});
ok(r.deballe&&Math.abs(r.tot-r.stock)<16&&r.adm===r.tot,'l’admin : la taille stockée ('+Math.round(r.stock/1024)+' Ko), les trades déballés ('+r.trades+')');

// ═══ 11. La page fermée pendant qu'une écriture est en route (elle n'arrive jamais) ═══
// a. Une écriture lente qui aboutit : la page cachée en route garde une copie, que l'écriture réussie efface.
await p.evaluate(()=>{const vrai=window.fbTx.runTransaction;window.__vrai=vrai;window.fbTx.runTransaction=async function(){await new Promise(r=>setTimeout(r,1500));return vrai.apply(this,arguments)}});
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-3-C'].challenge.days.push({date:'2026-10-22',pl:95,status:'validated',validated:true,notes:'Séance lente mais arrivée',sessions:[],score:6,plages:[]});saveUserData(d)});
await att(700);
r=await p.evaluate(()=>({vol:SAU.vol}));
await p.evaluate(()=>sauQuitte());await att(300);
C=await copies();
ok(r.vol===1&&C.length===1&&C[0].raison==='page cachée','la page cachée pendant une écriture en route : une copie ('+JSON.stringify({vol:r.vol,copies:C.map(c=>c.raison)})+')');
await att(1700);
C=await copies();
r=await p.evaluate(()=>({vol:SAU.vol,db:__fs.db['users/moi'].accounts['APX-3-C'].challenge.days.some(x=>x.date==='2026-10-22')}));
ok(r.vol===0&&r.db&&C.length===0,'l’écriture aboutit : le serveur a la séance, la copie s’efface ('+JSON.stringify({vol:r.vol,db:r.db,copies:C.length})+')');
// b. La page fermée (rechargée) pendant l'écriture : elle n'arrive jamais au serveur ; la copie la ramène au chargement suivant.
await p.evaluate(()=>{const vrai=window.__vrai;window.fbTx.runTransaction=async function(){await new Promise(r=>setTimeout(r,600000));return vrai.apply(this,arguments)}});
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-4-C'].challenge.days.push({date:'2026-10-22',pl:180,status:'validated',validated:true,notes:'Saisie juste avant de fermer la page',sessions:[],score:9,plages:[]});saveUserData(d)});
await att(700);
r=await p.evaluate(()=>({vol:SAU.vol,db:__fs.db['users/moi'].accounts['APX-4-C'].challenge.days.some(x=>x.date==='2026-10-22')}));
ok(r.vol===1&&!r.db,'une écriture en route, le serveur ne l’a pas encore ('+JSON.stringify(r)+')');
const avant11=await etatDb();
await recharger(avant11);
await att(3300);
r=await p.evaluate(()=>{const d=getUserData();return {ici:d.accounts['APX-4-C'].challenge.days.some(x=>x.date==='2026-10-22'&&/juste avant/.test(x.notes)),
  db:__fs.db['users/moi'].accounts['APX-4-C'].challenge.days.some(x=>x.date==='2026-10-22'),autre:__fs.db['users/moi'].accounts['APX-3-C'].challenge.days.some(x=>x.date==='2026-10-22'),
  alerte:[...document.querySelectorAll('.jda-ov')].map(x=>x.textContent).join(' | ')}});
ok(r.ici&&r.db&&r.autre,'la page rechargée : la séance saisie juste avant revient et part au serveur, rien d’autre ne bouge ('+JSON.stringify({ici:r.ici,db:r.db,autre:r.autre})+')');
ok(/sont revenus/.test(r.alerte),'une fenêtre le dit');
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await att(800);
C=await copies();
ok(C.length===0,'la copie s’efface une fois au serveur ('+C.length+')');
// c. Une copie déjà arrivée au serveur (l'écriture avait abouti avant la fermeture) : rien à dire, rien ne bouge.
await p.evaluate(()=>{SAU.dernierVite=null;return sauGarderVite('page cachée')});await att(200);
C=await copies();
ok(C.length===1&&C[0].ls===1,'la copie rapide est dans localStorage ('+JSON.stringify(C.map(c=>c.raison+(c.ls?' (localStorage) ':' ')+Math.round(c.n/1024)+' Ko'))+')');
const avant11c=await etatDb();
await recharger(avant11c);
await att(3000);
r=await p.evaluate(()=>({alerte:[...document.querySelectorAll('.jda-ov')].map(x=>x.textContent).join(' | '),ecr:__fs.ecr}));
C=await copies();
ok(!/sont revenus/.test(r.alerte)&&C.length===0,'une copie que le serveur a déjà : pas de fenêtre, la copie s’efface ('+JSON.stringify({alerte:r.alerte.slice(0,60),copies:C.length})+')');

// ═══ 12. Un changement fait pendant qu'une écriture est en route n'est jamais annulé ═══
// (bug trouvé le 23 octobre 2026 : la base des fusions était copiée après l'écriture, d'après les données d'ici ; un changement
// fait pendant le trajet y entrait sans être au serveur, et l'écriture suivante reprenait la version du serveur.)
await p.evaluate(()=>{const vrai=window.__vrai||window.fbTx.runTransaction;window.__vrai=vrai;
  window.fbTx.runTransaction=function(db,fn){return vrai(db,async function(tx){const r=await fn(tx);await new Promise(x=>setTimeout(x,1500));return r})}});
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-5-C'].challenge.days.push({date:'2026-10-22',pl:60,status:'validated',validated:true,notes:'Première saisie',sessions:[],score:5,plages:[]});saveUserData(d)});
await att(900);                                                  // la première écriture est en route (1,5 s)
r=await p.evaluate(()=>({vol:SAU.vol,n0:getUserData().accounts['APX-6-C'].challenge.tv.trades.length}));
await p.evaluate(()=>{const d=getUserData(), pd=d.accounts['APX-6-C'].challenge;
  pd.days.push({date:'2026-10-22',pl:310,status:'validated',validated:true,notes:'Saisie pendant que l’écriture était en route',sessions:[],score:8,plages:[]});
  pd.tv.trades=pd.tv.trades.concat(__trades(25,77,22));
  d.accounts['APX-5-C'].challenge.days.find(x=>x.date==='2026-10-22').notes='Première saisie, complétée en route';saveUserData(d)});
await att(5200);
r=Object.assign(r,await p.evaluate(()=>{const d=getUserData(), db=jdLu(JSON.parse(JSON.stringify(__fs.db['users/moi'])));
  const s6=x=>x.accounts['APX-6-C'].challenge.days.some(j=>j.date==='2026-10-22'&&/en route/.test(j.notes)), n6=x=>x.accounts['APX-6-C'].challenge.tv.trades.length,
    s5=x=>(x.accounts['APX-5-C'].challenge.days.find(j=>j.date==='2026-10-22')||{}).notes;
  return {ici:s6(d),srv:s6(db),nIci:n6(d),nSrv:n6(db),n5ici:s5(d),n5srv:s5(db),vol2:SAU.vol}}));
ok(r.vol===1,'la première écriture est en route quand le second changement arrive');
ok(r.ici&&r.srv,'la séance saisie pendant le trajet reste ici et arrive au serveur ('+JSON.stringify({ici:r.ici,serveur:r.srv})+')');
ok(r.nIci===r.nSrv&&r.nIci===r.n0+25,'les 25 trades arrivés pendant le trajet restent ici et au serveur ('+r.n0+' → '+r.nIci+' / '+r.nSrv+')');
ok(/complétée en route/.test(r.n5ici||'')&&/complétée en route/.test(r.n5srv||''),'une note retouchée pendant le trajet garde sa dernière version ('+r.n5srv+')');
await p.evaluate(()=>{window.fbTx.runTransaction=window.__vrai});

// ═══ 13. Les gros champs compressés (bug du 27 octobre 2026 : le document dépassait 1 Mo alors que les carnets étaient
// compressés — le catalogue de Cycles, recopié du comparateur, en prenait ~300 Ko et plus) ═══
const CATA=`(n=>{const c={};for(let i=0;i<n;i++){const k='CPFFIRME'+i+'FORMULE'+(i%7);c[k]={nom:'Firme n°'+(i%40),gamme:'Formule '+(i%7)+' · évaluation',recurrent:i%3===0,remise:0,tva:0,
  note:'Achat unique, coupon déjà déduit. Le reset se paie à part.',cpf:{f:'firme-'+(i%40),p:'formule-'+(i%7)},
  offres:[25000,50000,100000,150000].map((t,j)=>({id:'o'+i+'-'+j,taille:t,prix:50+i%90+j*40,plein:89+j*55,reset:0,objectif:t*.06,perteMax:t*.04,prix5:0,activation:j*10}))}}return c})`;
r=await p.evaluate(C=>{const cat=(new Function('return '+C))()(1200), small=(new Function('return '+C))()(10);
  const big={accounts:{A:{challenge:{days:[],tv:{trades:__trades(30,5,1)}}}},catalogue:cat,notifs:{l:[1,2,3]},accounting:{expenses:[],payouts:[]},before30:undefined};
  delete big.before30;
  const clair=sauTaille(cat), w=sauPourEcrire(big), lu=jdLu(JSON.parse(JSON.stringify(w)));
  const pt=sauPourEcrire({accounts:{},catalogue:small});
  return {clair,tz:typeof (w._z&&w._z.catalogue)==='string',sans:!('catalogue' in w),taille:sauTailleDoc(w),egal:JSON.stringify(lu.catalogue)===JSON.stringify(cat),
    plusZ:!('_z' in lu),notifs:Array.isArray(w.notifs&&w.notifs.l),petit:!('_z' in pt)&&!!pt.catalogue}},CATA);
ok(r.tz&&r.sans,'au-delà de 450 Ko, le plus gros champ (le catalogue, '+Math.round(r.clair/1024)+' Ko en clair) part compressé dans _z');
ok(r.taille<120*1024,'le document à écrire ne pèse plus que '+Math.round(r.taille/1024)+' Ko');
ok(r.egal&&r.plusZ,'relu, le catalogue est identique et _z ne reste pas en mémoire');
ok(r.notifs,'notifs (écrit seul par les notifications) reste en clair');
ok(r.petit,'un petit document s’écrit en clair, sans _z');
// Le document de Hichem : sa comptabilité (lue par le site Before 30) n'est jamais compressée.
r=await p.evaluate(C=>{const cat=(new Function('return '+C))()(1200);
  const x=sauPourEcrire({accounts:{},accounting:{expenses:Array.from({length:4000},(_,i)=>({id:'e'+i,date:'2026-10-01',propfirm:'Apex',price:149,comment:'Une dépense un peu longue pour peser'}))},catalogue:cat,before30:{pockets:[]}});
  return {acc:Array.isArray(x.accounting&&x.accounting.expenses),cat:!!(x._z&&x._z.catalogue)}},CATA);
ok(r.acc&&r.cat,'le document de Hichem (before30) : la comptabilité reste en clair, le catalogue part compressé');
// En vrai : un catalogue énorme fait dépasser 1 Mio ; il part compressé, sans échec.
await p.evaluate(()=>{const b=document.querySelector('.jda-ov .jda-ok');if(b)b.click()});await att(300);
await p.evaluate(C=>{const d=getUserData();d.catalogue=(new Function('return '+C))()(2400);saveUserData(d)},CATA);
await att(1600);
r=await p.evaluate(C=>{const db=__fs.db['users/moi'], cat=(new Function('return '+C))()(2400);
  return {z:!!(db._z&&typeof db._z.catalogue==='string'),clair:'catalogue' in db,taille:__fs.taille('users/moi'),echec:!!SAU.echec,
    clairTaille:sauTaille(cat),egal:JSON.stringify(jdLu(JSON.parse(JSON.stringify(db))).catalogue)===JSON.stringify(cat)}},CATA);
ok(r.z&&!r.clair&&!r.echec,'un catalogue de '+Math.round(r.clairTaille/1024)+' Ko : il part compressé, l’écriture réussit');
ok(r.taille<700*1024&&r.egal,'le document stocké pèse '+Math.round(r.taille/1024)+' Ko ; relu, le catalogue est identique');
r=await p.evaluate(async()=>{const x=await loadUserDataFromCloud('moi','eyniss.bouzned@gmail.com');return {n:Object.keys(x.catalogue||{}).length,z:'_z' in x}});
ok(r.n===2400&&!r.z,'le chargement déballe le catalogue (2 400 gammes, plus de _z en mémoire)');
// Une version d'avant (pas rechargée) écrit un catalogue en clair à côté de la chaîne : le clair passe devant, rien ne se perd.
await p.evaluate(()=>__fs.autre(d=>{d.catalogue={CPFFIRME0FORMULE0:{nom:'Firme retouchée ailleurs',gamme:'Formule 0',offres:[]},NOUVELLE:{nom:'Ajoutée ailleurs',gamme:'X',offres:[]}}}));
await att(700);
r=await p.evaluate(()=>{const c=getUserData().catalogue;return {n:Object.keys(c).length,ret:c.CPFFIRME0FORMULE0&&c.CPFFIRME0FORMULE0.nom,nouv:!!c.NOUVELLE,autre:!!c.CPFFIRME5FORMULE5}});
ok(r.n===2401&&r.ret==='Firme retouchée ailleurs'&&r.nouv&&r.autre,'un catalogue en clair à côté de la chaîne : le clair passe devant, la chaîne apporte le reste ('+r.n+' gammes)');
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-1-C'].note='après la fusion';saveUserData(d)});await att(1300);
r=await p.evaluate(()=>{const db=__fs.db['users/moi'];return {clair:'catalogue' in db,z:!!(db._z&&db._z.catalogue),n:Object.keys(jdLu(JSON.parse(JSON.stringify(db))).catalogue).length}});
ok(!r.clair&&r.z&&r.n===2401,'l’écriture suivante remet tout dans la chaîne ('+r.n+' gammes, plus rien en clair)');
// Le document de Hichem s'écrit champ par champ : _z s'efface quand plus rien n'est compressé.
r=await p.evaluate(async()=>{const vrai=currentUser;currentUser={uid:'moi',email:'hichemgff@gmail.com'};window._jdCles=Object.keys(getUserData());
  try{const d=JSON.parse(JSON.stringify(getUserData()));d.catalogue={PETIT:{nom:'P',gamme:'G',offres:[]}};
    await jdEcrireUser(window.fbFns.doc(window.fbDb,'users','moi'),d);
    const db=__fs.db['users/moi'];return {z:'_z' in db,cat:db.catalogue&&Object.keys(db.catalogue).join()}}finally{currentUser=vrai}});
ok(!r.z&&r.cat==='PETIT','le document de Hichem (champ par champ) : _z s’efface quand plus rien n’est compressé');
await p.evaluate(()=>__fs.autre(d=>{}));await att(500);

// ═══ 14. Le bandeau d'un échec se ferme (« j'ai compris ce message, il faut que je puisse l'enlever ») ═══
await p.evaluate(()=>{__fs.refus=Object.assign(new Error('Document cannot be written because its size (1,100,000 bytes) exceeds the maximum allowed size of 1,048,576 bytes.'),{code:'invalid-argument'});
  const d=getUserData();d.accounts['APX-2-C'].note='refusée';saveUserData(d)});
await att(1300);
await p.evaluate(()=>{document.querySelectorAll('.jda-ov .jda-ok').forEach(b=>b.click())});await att(500);
r=await p.evaluate(()=>{const b=document.querySelector('#sau-b:not([hidden])'),x=b&&b.querySelector('.sau-x');
  return {b:!!b,x:!!x,lab:x&&x.getAttribute('aria-label'),t:x&&x.getAttribute('title')}});
ok(r.b&&r.x&&r.lab==='Masquer ce message'&&!r.t,'le bandeau de l’échec a sa croix « Masquer ce message »');
if(W<=560){const bb=await p.evaluate(()=>{const b=document.querySelector('#sau-b').getBoundingClientRect(),x=document.querySelector('#sau-b .sau-x').getBoundingClientRect(),t=document.querySelector('#sau-b .sau-t').getBoundingClientRect();
    return {l:b.left,r:b.right,xl:x.left,xr:x.right,xt:x.top,bt:b.top,xw:x.width,xh:x.height,tr:t.right}});
  ok(bb.xl>=bb.l&&bb.xr<=bb.r&&bb.xt>=bb.bt&&bb.xw>=40&&bb.xh>=40&&bb.tr<=bb.xl+1,'au téléphone : la croix dans le coin, 40 px, sans toucher le texte ('+JSON.stringify(bb)+')')}
await p.screenshot({path:'shots/sauvegarde_croix_'+W+'.png'});
await p.click('#sau-b .sau-x');await att(300);
ok(await p.evaluate(()=>!document.querySelector('#sau-b:not([hidden])')),'× : le bandeau se range');
await p.evaluate(()=>{const d=getUserData();d.accounts['APX-2-C'].note='refusée encore';saveUserData(d)});await att(1300);
r=await p.evaluate(()=>({b:!!document.querySelector('#sau-b:not([hidden])'),e:!!SAU.echec,c:SAU.garde}));
ok(!r.b&&r.e&&r.c,'le même échec ne le fait pas revenir ; la copie de secours reste gardée');
await p.evaluate(()=>{__fs.refus=null;const d=getUserData();d.accounts['APX-2-C'].note='passée';saveUserData(d)});await att(1300);
r=await p.evaluate(()=>({e:!!SAU.echec,n:__fs.db['users/moi'].accounts['APX-2-C'].note}));
ok(!r.e&&r.n==='passée','l’écriture suivante réussit : tout est au serveur');
await p.evaluate(()=>{__fs.refus=Object.assign(new Error('Document cannot be written because its size (1,100,000 bytes) exceeds the maximum allowed size of 1,048,576 bytes.'),{code:'invalid-argument'});
  const d=getUserData();d.accounts['APX-2-C'].note='nouvel échec';saveUserData(d)});
await att(1300);
ok(await p.evaluate(()=>!!document.querySelector('#sau-b:not([hidden]) .sau-x')),'un nouvel échec, plus tard : le bandeau revient');
await p.evaluate(()=>{__fs.refus=null;const d=getUserData();d.accounts['APX-2-C'].note='fin';saveUserData(d)});await att(1300);

ok(natives===0,'aucune boîte native ('+natives+')');
const vraies=errs.filter(e=>!ATTENDUES.test(e));
ok(!vraies.length,'aucune erreur JS ('+JSON.stringify(vraies).slice(0,400)+')');
await fin();
