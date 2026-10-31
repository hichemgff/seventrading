// Plusieurs onglets ou appareils sur le même compte (bug du 14 octobre 2026 : « j'ai ajouté ma séance et indiqué que mon
// compte est cramé, mais ça me supprime ma séance et remet le compte en cours après quelques minutes »). Un Firestore
// simulé, fidèle sur ce qui compte ici : transactions rejouées quand le document a changé, écoute (onSnapshot), écriture
// d'un champ (updateDoc, increment, et l'update d'une transaction : les notifications) ; « l'autre appareil » écrit directement
// dans la base.
//   node synchro.mjs [largeur hauteur]
import {ouvrir,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900);
const {p,errs,fin}=await ouvrir(8471,W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
const att=ms=>p.waitForTimeout(ms);

await p.evaluate(()=>{
  const db={}, ecoutes=[], clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
  const cle=a=>a.filter(x=>typeof x==='string').join('/'), ref=(_,...a)=>({path:cle(a)});
  const snap=(path,pend)=>({exists:()=>db[path]!==undefined,data:()=>clone(db[path]),metadata:{hasPendingWrites:!!pend,fromCache:false},id:path.split('/').pop()});
  const F={coupe:false,refus:null,ecr:0,tx:0,rejoue:0,maj:0};
  const notifier=path=>{if(F.coupe)return;ecoutes.filter(e=>e.path===path&&e.actif).forEach(e=>setTimeout(()=>e.cb(snap(path)),5))};
  const appliquer=(d,champs)=>{Object.keys(champs).forEach(k=>{const v=champs[k];if(v&&v.__inc)d[k]=(Number(d[k])||0)+v.__inc;else d[k]=clone(v)})};
  const fbTx={
    doc:ref,
    async runTransaction(_,fn){
      F.tx++;
      for(let essai=0;essai<5;essai++){
        const lus={};let ecrit=null,champ=false;
        // set (l'écriture entière, jdEcrire) et update (un champ : les notifications, jdNotifsEcrire), comme le vrai SDK.
        const t={async get(r){lus[r.path]=JSON.stringify(db[r.path]);await new Promise(z=>setTimeout(z,F.lent||0));return snap(r.path)},set(r,v){ecrit=[r.path,clone(v)]},
          update(r,v){const d=clone(db[r.path])||{};appliquer(d,v);ecrit=[r.path,d];champ=true}};
        const res=await fn(t);
        if(Object.keys(lus).some(k=>JSON.stringify(db[k])!==lus[k])){F.rejoue++;continue}
        if(F.refus){const e=F.refus;throw e}
        if(ecrit){db[ecrit[0]]=ecrit[1];F.ecr++;if(champ)F.maj++;notifier(ecrit[0])}
        return res;
      }
      throw Object.assign(new Error('Transaction aborted'),{code:'aborted'});
    },
    // Une collection (les messages privés, les publications) : une liste vide ; un document : son instantané.
    onSnapshot(r,cb){if(r.path.split('/').length%2){setTimeout(()=>cb({size:0,empty:true,docs:[],forEach(){},docChanges:()=>[],metadata:{fromCache:false,hasPendingWrites:false}}),5);return ()=>{}}
      const e={path:r.path,cb,actif:true};ecoutes.push(e);setTimeout(()=>cb(snap(r.path)),5);return ()=>{e.actif=false}},
    async updateDoc(r,champs){
      if(F.refus)throw F.refus;
      const d=db[r.path]=clone(db[r.path])||{};appliquer(d,champs);F.maj++;
      // L'événement local d'une écriture en attente (que la synchronisation ignore), puis rien (même contenu).
      ecoutes.filter(e=>e.path===r.path&&e.actif).forEach(e=>setTimeout(()=>e.cb(snap(r.path,true)),1));
    },
    increment:n=>({__inc:n})
  };
  window.__fs=Object.assign(F,{db,ecoutes,
    // L'autre appareil : il lit le document, le change, l'écrit (version +1) ; l'écoute de cette page le reçoit (sauf coupée).
    autre(f){const d=clone(db['users/moi']);f(d);d._v=(Number(d._v)||0)+1;db['users/moi']=d;notifier('users/moi')}});
  window.fbDb={};window.fbTx=fbTx;
  window.fbFns=Object.assign({},window.fbFns||{},{doc:ref,collection:(_,...a)=>({path:cle(a)}),query:c=>({path:c.path}),orderBy:()=>0,limit:()=>0,where:()=>0,
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {size:l.length,empty:!l.length,docs:l.map(([id,v])=>({id,data:()=>clone(v)})),forEach:f=>l.forEach(([id,v])=>f({id,data:()=>clone(v)}))}},
    async getDoc(r){return snap(r.path)},async setDoc(r,v,o){if(o&&(o.merge||o.mergeFields)){const d=db[r.path]=clone(db[r.path])||{};appliquer(d,v)}else db[r.path]=clone(v);F.ecr++;notifier(r.path)},
    async addDoc(c,v){const id='a'+Math.random().toString(36).slice(2,8);db[c.path+'/'+id]=clone(v);return {id}},async deleteDoc(r){delete db[r.path]},
    async updateDoc(r,c){return fbTx.updateDoc(r,c)},increment:n=>({__inc:n}),deleteField:()=>null,
    onSnapshot:fbTx.onSnapshot,runTransaction:fbTx.runTransaction,signOut:async()=>{}});
  const j=(date,pl,st)=>({date,pl,status:st||'validated',validated:st!=='failed',notes:'',sessions:[],score:0,plages:[]});
  db['users/moi']={onboarded:true,__email:'eyniss.bouzned@gmail.com',_v:4,rules:{challenge:[],funded:[]},setup:{instrument:'NQ',clipSize:2},
    accounting:{months:[],expenses:[],payouts:[]},
    accounts:{
      'TPT-F':{propFirm:'Take Profit Trader',size:50000,phase:'funded',state:'active',createdAt:'2026-10-01',displayName:'TPT 50K',
        funded:{target:250,phaseTotal:1500,days:[j('2026-10-12',300),j('2026-10-13',220)]},challenge:{target:3000,days:[]}},
      'APX-C':{propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-05',displayName:'Apex 50K',
        challenge:{target:3000,days:[j('2026-10-13',450)]},funded:{target:250,days:[]}}}};
});
// La vraie connexion : le chargement, la base des fusions, l'écoute.
const charge=await p.evaluate(async()=>{
  await enterApp({uid:'moi',email:'eyniss.bouzned@gmail.com',displayName:''});
  await new Promise(r=>setTimeout(r,900));
  return {comptes:Object.keys(getUserData().accounts).length,base:!!JD_SYNC.base,ecoute:__fs.ecoutes.filter(e=>e.actif&&e.path==='users/moi').length,v:JD_SYNC.v,dbv:__fs.db['users/moi']._v};
});
ok(charge.comptes===2&&charge.base&&charge.ecoute===1,'connexion : les comptes, la base des fusions, une écoute du document ('+JSON.stringify(charge)+')');
await p.evaluate(()=>{const o=document.getElementById('boot-overlay');if(o)o.style.display='none';document.getElementById('login-overlay').style.display='none'});

// 1. L'autre appareil saisit une séance et crame un compte : ils arrivent ici, et la page se redessine.
let evts=0;await p.exposeFunction('__recu',()=>{evts++});
await p.evaluate(()=>{document.addEventListener('jd-sync-recu',()=>window.__recu());openPhase('challenge')});await att(400);
await p.evaluate(()=>__fs.autre(d=>{d.accounts['TPT-F'].funded.days.push({date:'2026-10-14',pl:-850,status:'failed',validated:false,notes:'',sessions:[],score:0,plages:[]});
  const a=d.accounts['APX-C'];a.state='blown';a.blownAt='2026-10-14';a.blownReason='news de 14 h 30'}));
await att(700);
const r1=await p.evaluate(()=>{const d=getUserData();return {j:d.accounts['TPT-F'].funded.days.length,st:d.accounts['APX-C'].state,
  carte:((document.querySelector('.account-card[data-name="APX-C"] .cpt-bd')||{}).textContent||''),v:JD_SYNC.v}});
ok(r1.j===3&&r1.st==='blown','ce que l’autre appareil écrit arrive ici : la séance, le compte cramé ('+JSON.stringify(r1)+')');
ok(/Cramé/.test(r1.carte),'la page se redessine : la carte du challenge dit « Cramé » ('+r1.carte+')');
ok(evts===1,'un seul événement « jd-sync-recu » ('+evts+')');

// 2. Un onglet resté ouvert sans nouvelles (écoute coupée) : une notification n'écrit que son champ.
await p.evaluate(()=>{__fs.coupe=true;__fs.autre(d=>{d.accounts['TPT-F'].funded.days.push({date:'2026-10-15',pl:410,status:'validated',validated:true,notes:'S4',sessions:[],score:0,plages:[]})})});
const r2=await p.evaluate(async()=>{const d=getUserData();const N=notifEtat(d);N.liste=[{id:'t1',t:'abonne',uid:'u1',ts:Date.now()}].concat(N.liste);
  const maj=__fs.maj;notifSauver(d);await new Promise(r=>setTimeout(r,300));const s=__fs.db['users/moi'];
  return {maj:__fs.maj-maj,jdb:s.accounts['TPT-F'].funded.days.length,notif:(s.notifs&&s.notifs.liste||[]).some(x=>x.id==='t1'),jici:d.accounts['TPT-F'].funded.days.length}});
ok(r2.maj>=1&&r2.jdb===4&&r2.notif,'une notification d’un onglet resté ouvert n’écrit que son champ : la séance saisie ailleurs reste ('+JSON.stringify(r2)+')');

// 3. Toujours sans nouvelles, une écriture entière : la transaction relit le serveur et fusionne.
const r3=await p.evaluate(async()=>{const d=getUserData();d.accounts['APX-C'].displayName='Apex 50K (renommé)';saveUserData(d);
  await new Promise(r=>setTimeout(r,900));const s=__fs.db['users/moi'];
  return {jdb:s.accounts['TPT-F'].funded.days.length,nom:s.accounts['APX-C'].displayName,st:s.accounts['APX-C'].state,jici:getUserData().accounts['TPT-F'].funded.days.length,v:s._v}});
ok(r3.jdb===4&&r3.nom==='Apex 50K (renommé)'&&r3.st==='blown','l’écriture d’un onglet en retard garde ce qui a été saisi ailleurs ('+JSON.stringify(r3)+')');
ok(r3.jici===4,'et l’onglet reprend la séance qu’il n’avait pas vue');

// 4. Le cas rapporté : la séance saisie ici, le compte cramé sur l'autre appareil, en même temps (même compte).
const r4=await p.evaluate(async()=>{
  __fs.autre(d=>{const a=d.accounts['TPT-F'];a.state='blown';a.blownAt='2026-10-15';a.blownReason='drawdown touché'});
  const d=getUserData();d.accounts['TPT-F'].funded.days.push({date:'2026-10-16',pl:-120,status:'failed',validated:false,notes:'ici',sessions:[],score:0,plages:[]});saveUserData(d);
  await new Promise(r=>setTimeout(r,900));const s=__fs.db['users/moi'], a=s.accounts['TPT-F'];
  return {st:a.state,raison:a.blownReason,j:a.funded.days.length,der:a.funded.days[a.funded.days.length-1].notes,ici:getUserData().accounts['TPT-F'].state}});
ok(r4.st==='blown'&&r4.raison==='drawdown touché'&&r4.j===5&&r4.der==='ici','même compte, deux appareils : la séance d’ici et le cramage d’ailleurs restent tous les deux ('+JSON.stringify(r4)+')');
ok(r4.ici==='blown','l’onglet d’ici voit le compte cramé');

// 5. Plus profond : un retrait ajouté ailleurs, une note de séance changée ici.
const r5=await p.evaluate(async()=>{
  __fs.autre(d=>{const pd=d.accounts['TPT-F'].funded;pd.retraits=(pd.retraits||[]).concat([{date:'2026-10-16',montant:500}])});
  const d=getUserData();d.accounts['TPT-F'].funded.days[0].notes='note d’ici';saveUserData(d);
  await new Promise(r=>setTimeout(r,900));const pd=__fs.db['users/moi'].accounts['TPT-F'].funded;
  return {ret:(pd.retraits||[]).length,note:pd.days[0].notes}});
ok(r5.ret===1&&r5.note==='note d’ici','un retrait saisi ailleurs et une note d’ici : les deux restent ('+JSON.stringify(r5)+')');

// 6. Rien de perdu quand la transaction est rejouée (l'autre appareil écrit pendant la lecture).
const r6=await p.evaluate(async()=>{
  __fs.lent=60;const avant=__fs.rejoue;
  const d=getUserData();d.setup.clipSize=3;saveUserData(d);
  await new Promise(r=>setTimeout(r,430));
  __fs.autre(d=>{d.accounts['APX-C'].notesCompte='écrit pendant la transaction'});
  await new Promise(r=>setTimeout(r,900));__fs.lent=0;const s=__fs.db['users/moi'];
  return {rejoue:__fs.rejoue-avant,clip:s.setup.clipSize,note:s.accounts['APX-C'].notesCompte,j:s.accounts['TPT-F'].funded.days.length}});
ok(r6.rejoue>=1&&r6.clip===3&&r6.note==='écrit pendant la transaction'&&r6.j===5,'une transaction rejouée garde les deux écritures ('+JSON.stringify(r6)+')');

// 7. L'écoute rouverte : l'écho de nos propres écritures ne redessine rien.
const r7=await p.evaluate(async()=>{__fs.coupe=false;const e0=window.__nEvt||0;let n=0;const f=()=>n++;document.addEventListener('jd-sync-recu',f);
  const d=getUserData();d.setup.clipSize=4;saveUserData(d);await new Promise(r=>setTimeout(r,900));document.removeEventListener('jd-sync-recu',f);
  return {n,clip:__fs.db['users/moi'].setup.clipSize}});
ok(r7.n===0&&r7.clip===4,'l’écho de notre écriture ne redessine rien ('+JSON.stringify(r7)+')');

// 8. La fiche ouverte : une séance qui arrive d'ailleurs s'y affiche ; jamais pendant une saisie.
await p.evaluate(()=>{openPhase('funded')});await att(500);
const r8=await p.evaluate(async()=>{
  const d=getUserData();d.accounts['TPT-F'].state='active';saveUserData(d);await new Promise(r=>setTimeout(r,700));
  openAccountPage('TPT-F');await new Promise(r=>setTimeout(r,900));
  const n0=document.querySelectorAll('#modal-days .day-card').length;
  const t=document.createElement('textarea');t.id='__saisie';document.querySelector('#account-page-host').appendChild(t);t.focus();
  __fs.autre(d=>{d.accounts['TPT-F'].funded.days.push({date:'2026-10-17',pl:260,status:'validated',validated:true,notes:'arrivée',sessions:[],score:0,plages:[]})});
  await new Promise(r=>setTimeout(r,600));
  const n1=document.querySelectorAll('#modal-days .day-card').length, focus=document.activeElement===t;
  t.blur();t.remove();await new Promise(r=>setTimeout(r,700));
  return {n0,n1,focus,n2:document.querySelectorAll('#modal-days .day-card').length,vue:currentView,cpt:currentAccount}});
ok(r8.n1===r8.n0&&r8.focus,'pendant une saisie, la fiche ne bouge pas ('+JSON.stringify(r8)+')');
ok(r8.n2===r8.n0+1&&r8.vue==='account'&&r8.cpt==='TPT-F','la saisie quittée, la fiche montre la séance arrivée d’ailleurs');
await p.screenshot({path:S+'shots/synchro-fiche.png'});

// 9. Une écriture refusée se dit (une fois) ; hors ligne, elle repart seule.
const r9=await p.evaluate(async()=>{
  __fs.refus=Object.assign(new Error('Document exceeds the maximum allowed size of 1,048,576 bytes'),{code:'invalid-argument'});
  const d=getUserData();d.setup.instrument='ES';saveUserData(d);await new Promise(r=>setTimeout(r,800));
  const ov=document.querySelector('.jda-ov');const t=ov?ov.innerText:'';
  saveUserData(d);await new Promise(r=>setTimeout(r,800));const n=document.querySelectorAll('.jda-ov').length;
  if(ov){const b=ov.querySelector('button');if(b)b.click()}
  __fs.refus=Object.assign(new Error('Failed to get document because the client is offline.'),{code:'unavailable'});
  d.setup.instrument='YM';saveUserData(d);await new Promise(r=>setTimeout(r,800));
  const ess=JD_SYNC.essais, alerte=document.querySelectorAll('.jda-ov').length;
  __fs.refus=null;await new Promise(r=>setTimeout(r,5600));
  return {t:t.slice(0,160),n,ess,alerte,inst:__fs.db['users/moi'].setup.instrument,essApres:JD_SYNC.essais}});
ok(/ne sont pas enregistrés/.test(r9.t)&&/1 Mo/.test(r9.t),'document trop gros : une fenêtre le dit ('+r9.t+')');
ok(r9.n<=1,'une seule fenêtre pour le même refus ('+r9.n+')');
ok(r9.ess===1&&r9.alerte===0,'hors ligne : pas de fenêtre, une relance prévue ('+JSON.stringify(r9)+')');
ok(r9.inst==='YM'&&r9.essApres===0,'le réseau revenu, la relance enregistre ('+r9.inst+')');

// 10. Sans les vraies fonctions du SDK (un test qui simule Firestore à l'ancienne) : l'écriture simple d'autrefois.
const r10=await p.evaluate(async()=>{const X=window.fbTx;window.fbTx=null;const n=__fs.ecr;const d=getUserData();d.setup.clipSize=5;saveUserData(d);
  await new Promise(r=>setTimeout(r,800));window.fbTx=X;return {ecr:__fs.ecr-n,clip:__fs.db['users/moi'].setup.clipSize}});
ok(r10.ecr===1&&r10.clip===5,'sans transaction : l’écriture simple ('+JSON.stringify(r10)+')');

ok(natives===0,'aucune boîte native ('+natives+')');
const vraies=errs.filter(e=>!/Save error/.test(e));   // les refus voulus du point 9
ok(!vraies.length,'aucune erreur'+(vraies.length?' : '+vraies.slice(0,4).join(' | '):''));
await fin();
