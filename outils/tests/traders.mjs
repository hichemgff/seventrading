// La salle des traders (outils/communaute/traders.*) sur un Firestore simulé, avec deux traders dans deux navigateurs
// (TomJedusor et Eyniss) qui partagent la même salle :
//   1. l'onglet « La salle » juste après le Fil ; la salle créée une seule fois quand les deux entrent ensemble ;
//   2. les connectés (la pile, « 2 traders connectés », la colonne : où ils sont) ;
//   3. un message d'une page à l'autre, Entrée envoie, Maj + Entrée passe à la ligne ;
//   4. une photo choisie, une photo collée, une capture de l'écran : postImg/sdt-… à son nom, lue chez l'autre, en grand (Échap) ;
//   5. l'écran filmé : une vidéo en morceaux (postImg/sdt-…-v0…), l'aperçu et la durée chez l'autre, lue d'un clic ;
//   6. retirer son message (et son média) ; jamais celui d'un autre ;
//   7. les non lus sur l'onglet ;
//   8. le bloc du Mode Trading : la même discussion, écrire depuis le bloc, « Dans le Mode Trading », Échap dans le champ ;
//   9. partir : la présence s'efface ; sans pseudo, « Choisir mon pseudo » ;
//  10. la salle n'est jamais une publication ; l'adresse #communaute/salle-des-traders ; rien de natif, rien qui déborde.
//   node traders.mjs 1440 900   (et 390 844 ; JD_CLAIR=1 devant pour le mode clair)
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
const A=await trader(8600+W%37,'moi'), B=await trader(8650+W%37,'u2');
const pa=A.p, pb=B.p;
for(const p of [pa,pb])await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(b=>b.remove());soc.onglet='fil';switchView('commu')});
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
const PNG=Buffer.from(await pa.evaluate(()=>{const c=document.createElement('canvas');c.width=64;c.height=32;const x=c.getContext('2d');x.fillStyle='#1C1C1E';x.fillRect(0,0,64,32);
  x.fillStyle='#30D158';x.fillRect(8,8,20,16);x.fillStyle='#FF453A';x.fillRect(36,4,20,24);return c.toDataURL('image/png').split(',')[1]}),'base64');

// ═══ 1. L'onglet, entrer ensemble : une seule salle ═══
{const t=await pa.evaluate(()=>[...document.querySelectorAll('#cm-tabs button[data-t]')].map(b=>b.dataset.t));
 ok(t[0]==='fil'&&t[1]==='traders'&&t.length===7,'l’onglet « La salle » juste après le Fil ('+t.join(' · ')+')');}
{const r=await pa.evaluate(()=>{const t=document.querySelector('.cmx-mt'),n=document.getElementById('cm-tabs'),d=document.querySelector('#cmx-barre .cmx-pub');if(!t||!n||!t.getClientRects().length)return null;
   const T=t.getBoundingClientRect(),N=n.getBoundingClientRect(),P=d?d.getBoundingClientRect():null;return {t:Math.round(T.right),n:Math.round(N.left),nd:Math.round(N.right),p:P?Math.round(P.left):1e9}});
 if(r&&!TEL)ok(r.t<=r.n+1&&r.nd<=r.p+1,'en plein écran, les sept rubriques tiennent dans la barre (titre jusqu’à '+r.t+', rubriques '+r.n+' → '+r.nd+', boutons dès '+r.p+')');}
await Promise.all([pa.evaluate(()=>socOnglet('traders')),pb.evaluate(()=>{location.hash='#communaute/salle-des-traders'})]);
await attendre(async()=>(await lire(pa)).pres.includes('2 traders')&&(await lire(pb)).pres.includes('2 traders'),8000);
{const a=await lire(pa),b=await lire(pb);
 ok(creations===1&&store['posts/salle-des-traders']&&!('cree' in store['posts/salle-des-traders']),'les deux entrent ensemble : une seule salle créée, sans « cree » (créations : '+creations+')');
 ok(b.onglet==='traders'&&a.hash==='#communaute/salle-des-traders','l’adresse #communaute/salle-des-traders ouvre la salle ('+a.hash+')');
 ok(/salle des traders/i.test(a.titre),'le titre de l’onglet : « '+a.titre+' »');
 ok(/2 traders connectés/.test(a.pres)&&/2 traders connectés/.test(b.pres),'les connectés : « '+a.pres+' »');
 if(!TEL)ok(/Toi.*Dans la Communauté/.test(a.liste)&&/Eyniss/.test(a.liste),'la colonne des connectés : « '+a.liste.slice(0,90)+' »');
 const v=store['posts/salle-des-traders'].votes;ok(v&&v.moi&&v.u2&&v.moi.p==='TomJedusor'&&v.moi.o==='c','la présence est le vote du trader ({s, p, o})');}
await pa.screenshot({path:DOSSIER+'shots/sdt_vide'+(CLAIR?'_clair':'')+'_'+W+'.png'});

// ═══ 3. Un message d'une page à l'autre ═══
await ecrire(pa,'Bonjour la salle, NQ sur le VWAP');
await attendre(async()=>(await lire(pb)).flux.includes('NQ sur le VWAP'));
{const b=await lire(pb),a=await lire(pa);
 ok(b.flux.includes('TomJedusor')&&b.flux.includes('NQ sur le VWAP'),'le message arrive chez Eyniss ('+b.flux.slice(0,60)+')');
 ok(a.flux.includes('Toi'),'chez soi : « Toi »');
 ok(await pa.evaluate(()=>document.getElementById('sdt-c-ta').value===''),'Entrée envoie et vide le champ');}
await pb.click('#sdt-c-ta');await pb.keyboard.type('Ligne 1');await pb.keyboard.press('Shift+Enter');await pb.keyboard.type('Ligne 2');
ok(await pb.evaluate(()=>document.getElementById('sdt-c-ta').value==='Ligne 1\nLigne 2'),'Maj + Entrée passe à la ligne');
await pb.keyboard.press('Enter');await pause(300);
await attendre(async()=>(await lire(pa)).flux.includes('Ligne 2'));
{const a=await lire(pa);ok(a.flux.includes('Eyniss')&&a.n===2,'la réponse d’Eyniss chez Tom ('+a.n+' messages)');}
// deux messages trop vite
await pb.fill('#sdt-c-ta','un');await pb.press('#sdt-c-ta','Enter');await pb.fill('#sdt-c-ta','deux');await pb.press('#sdt-c-ta','Enter');
{const t=await pb.evaluate(()=>document.getElementById('sdt-c-note').textContent);ok(/Un instant/.test(t),'deux messages trop vite : « '+t+' »');}
await pause(1300);await pb.press('#sdt-c-ta','Enter');await pause(400);

// ═══ 4. Les photos : choisie, collée, capture de l'écran ═══
await pa.setInputFiles('#sdt-c-f',{name:'graphique.png',mimeType:'image/png',buffer:PNG});
await attendre(()=>pa.evaluate(()=>!document.getElementById('sdt-c-pj').hidden));
{const t=await pa.evaluate(()=>document.getElementById('sdt-c-pj').textContent);ok(/Photo jointe/.test(t),'une photo choisie : sa vignette avant l’envoi (« '+t.slice(0,40)+' »)');}
await pa.fill('#sdt-c-ta','Mon niveau du jour');await pa.press('#sdt-c-ta','Enter');
await attendre(()=>pb.evaluate(()=>!!document.querySelector('#sdt-c-flux .sdt-img img[src^="data:image"]')),8000);
{const k=Object.keys(store).filter(x=>/^postImg\/sdt-/.test(x));const d=k.length?store[k[0]]:null;
 ok(k.length===1&&d.uid==='moi'&&d.data.length<1e6,'la photo : postImg/sdt-… à son nom, '+(d?d.data.length:0)+' caractères');
 const m=Object.values(store).find(x=>x&&x.m&&x.m.t==='img');ok(m&&m.texte==='Mon niveau du jour'&&m.m.k===k[0].split('/')[1]&&m.m.w===64,'le message porte la photo {t, k, w, h} et sa légende');
 ok(await pb.evaluate(()=>!!document.querySelector('#sdt-c-flux .sdt-img img[src^="data:image"]')),'la photo s’affiche chez Eyniss');
 ok(await pa.evaluate(()=>document.getElementById('sdt-c-pj').hidden),'envoyée : la pièce jointe part du champ');}
await pb.click('#sdt-c-flux .sdt-img');await pause(300);
{const r=await pb.evaluate(()=>{const lb=document.getElementById('sdt-lb');return lb?{img:!!lb.querySelector('img[src^="data:image"]'),t:lb.querySelector('.sdt-lb-t').textContent,focus:document.activeElement===lb.querySelector('.sdt-lb-x')}:null});
 ok(r&&r.img&&/TomJedusor/.test(r.t)&&r.focus,'un clic : la photo en grand, son auteur, le focus sur « Fermer »');}
await pb.keyboard.press('Escape');await pause(200);
ok(await pb.evaluate(()=>!document.getElementById('sdt-lb')&&document.activeElement&&document.activeElement.classList.contains('sdt-img')),'Échap la ferme et rend le focus à la photo');
// collée (Ctrl + V d'une capture)
await pb.evaluate(async b64=>{const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);
  const dt=new DataTransfer();dt.items.add(new File([u],'capture.png',{type:'image/png'}));const ta=document.getElementById('sdt-c-ta');ta.focus();
  ta.dispatchEvent(new ClipboardEvent('paste',{clipboardData:dt,bubbles:true,cancelable:true}))},PNG.toString('base64'));
ok(await attendre(()=>pb.evaluate(()=>/Photo jointe/.test(document.getElementById('sdt-c-pj').textContent))),'une capture collée dans le champ devient la pièce jointe');
await pb.click('.sdt-c .sdt-pj-x');await pause(150);
ok(await pb.evaluate(()=>document.getElementById('sdt-c-pj').hidden),'la croix retire la pièce jointe');
// une capture de l'écran, en un clic (ordinateur)
if(!TEL){
  ok(await pa.evaluate(()=>!!document.querySelector('#sdt-c-form [aria-label="Capturer mon écran"]')),'« Capturer mon écran » dans le champ');
  await pa.click('#sdt-c-form [aria-label="Capturer mon écran"]');
  ok(await attendre(()=>pa.evaluate(()=>/Photo jointe/.test(document.getElementById('sdt-c-pj').textContent))),'la capture de l’écran devient la pièce jointe');
  await pa.click('.sdt-c .sdt-pj-x');
}

// ═══ 5. L'écran filmé : une vidéo en morceaux ═══
if(!TEL){
  await pb.evaluate(()=>{SDT_MORCEAU=20000});   // de petits morceaux : la vidéo en fait plusieurs
  await pb.click('#sdt-c-rec');await pause(400);
  {const r=await pb.evaluate(()=>({t:document.getElementById('sdt-c-pj').textContent,on:document.getElementById('sdt-c-rec').getAttribute('aria-pressed')}));
   ok(/Ton écran est filmé/.test(r.t)&&r.on==='true','« Filmer mon écran » : l’enregistrement, son temps, « Arrêter » ('+r.t.slice(0,50)+')');}
  await pause(2600);
  await pb.click('.sdt-c .sdt-pj-b');
  ok(await attendre(()=>pb.evaluate(()=>/Vidéo jointe/.test(document.getElementById('sdt-c-pj').textContent)),8000),'arrêté : la vidéo jointe, sa durée et son poids');
  {const t=await pb.evaluate(()=>document.getElementById('sdt-c-pj').textContent);console.log('      '+t);}
  await pb.fill('#sdt-c-ta','Regardez la cassure');await pb.press('#sdt-c-ta','Enter');
  await attendre(()=>pa.evaluate(()=>!!document.querySelector('#sdt-c-flux .sdt-vid')),10000);
  {const v=Object.values(store).find(x=>x&&x.m&&x.m.t==='vid');const n=v?v.m.n:0;const k=Object.keys(store).filter(x=>v&&x.startsWith('postImg/'+v.m.k+'-v'));
   ok(v&&n>1&&k.length===n&&k.every(x=>store[x].uid==='u2'&&store[x].data.length<1e6),'la vidéo : '+n+' morceaux postImg/…-v0… à son nom');
   ok(v&&/^video\/webm/.test(v.m.mime)&&v.m.d>=1.5&&v.m.ap&&v.m.ap.length<60000,'le message porte sa durée ('+(v&&v.m.d)+' s), son type et son aperçu ('+(v&&v.m.ap?v.m.ap.length:0)+' caractères)');
   const r=await pa.evaluate(()=>{const b=document.querySelector('#sdt-c-flux .sdt-vid');return {ap:!!b.querySelector('img[src^="data:image/jpeg"]'),d:b.querySelector('.sdt-vid-d').textContent,lus:Object.keys(window.__sdtLus).filter(k=>/-v\d+$/.test(k)).length}});
   ok(r.ap&&/^0:0\d$/.test(r.d)&&r.lus===0,'chez Tom : l’aperçu et la durée (« '+r.d+' »), aucun morceau lu avant qu’on la lance');
   await pa.click('#sdt-c-flux .sdt-vid-b');
   ok(await attendre(()=>pa.evaluate(()=>{const v=document.querySelector('#sdt-c-flux .sdt-vid video');return !!(v&&/^blob:/.test(v.src)&&v.readyState>=1)}),8000),'un clic : les morceaux lus, la vidéo se lit (le lecteur du navigateur)');
   const lus=await pa.evaluate(()=>Object.keys(window.__sdtLus).filter(k=>/-v\d+$/.test(k)).length);ok(lus===n,'chaque morceau lu une fois ('+lus+' sur '+n+')');}
  // un nouveau message ne relance pas la vidéo (le message déjà là ne se redessine pas)
  await pa.evaluate(()=>{document.querySelector('#sdt-c-flux .sdt-vid video').dataset.garde='1'});
  await pb.fill('#sdt-c-ta','Et maintenant ?');await pb.press('#sdt-c-ta','Enter');
  await attendre(async()=>(await lire(pa)).flux.includes('Et maintenant'));
  ok(await pa.evaluate(()=>{const v=document.querySelector('#sdt-c-flux .sdt-vid video');return !!(v&&v.dataset.garde==='1')}),'un message de plus : la vidéo lancée reste où elle est');
  await pa.screenshot({path:DOSSIER+'shots/sdt_salle'+(CLAIR?'_clair':'')+'_'+W+'.png'});
}else{
  // (un vrai téléphone, au doigt — pointer:coarse —, n'a ni la capture ni l'écran filmé : sdtPeutEcran ; ici, un écran étroit à la souris)
  ok(await pa.evaluate(()=>!!document.querySelector('#sdt-c-form [aria-label="Joindre une photo ou une vidéo"]')),'au téléphone : la photo et la vidéo de la galerie');
  await pa.screenshot({path:DOSSIER+'shots/sdt_salle'+(CLAIR?'_clair':'')+'_'+W+'.png'});
}

// ═══ 6. Retirer : le sien seulement (et son média) ═══
{const r=await pb.evaluate(()=>[...document.querySelectorAll('#sdt-c-flux .sdt-msg')].map(m=>({moi:m.classList.contains('moi'),x:!!m.querySelector('.sdt-m-x')})));
 ok(r.every(x=>x.x===x.moi),'le bouton « Retirer » seulement sur ses messages (Eyniss n’est pas admin)');}
{const avant=Object.keys(store).filter(x=>/^postImg\/sdt-/.test(x)&&!/-v\d+$/.test(x)).length;
 const id=await pa.evaluate(()=>{const m=[...document.querySelectorAll('#sdt-c-flux .sdt-msg.moi')].find(x=>x.querySelector('.sdt-img'));return m&&m.dataset.k});
 await pa.hover('#sdt-c-flux .sdt-msg[data-k="'+id+'"]');await pa.click('#sdt-c-flux .sdt-msg[data-k="'+id+'"] .sdt-m-x');
 await pause(300);
 const c=await pa.evaluate(()=>{const o=[...document.querySelectorAll('.jda-ov')].find(x=>x.getClientRects().length);return o?o.textContent:''});
 ok(/Retirer ce message/.test(c)&&/photo/.test(c),'retirer : la confirmation maison (« '+c.slice(0,60)+' »)');
 await pa.evaluate(()=>{const o=[...document.querySelectorAll('.jda-ov')].find(x=>x.getClientRects().length);const b=[...o.querySelectorAll('button')].find(x=>/Retirer/.test(x.textContent));b.click()});
 await attendre(()=>pb.evaluate(()=>!document.querySelector('#sdt-c-flux .sdt-img')),6000);
 const apres=Object.keys(store).filter(x=>/^postImg\/sdt-/.test(x)&&!/-v\d+$/.test(x)).length;
 ok(await pb.evaluate(()=>!document.querySelector('#sdt-c-flux .sdt-img'))&&apres===avant-1,'le message et sa photo partent chez tout le monde (postImg effacé)');}

// ═══ 6 bis. Les messages vivent 24 heures (22 décembre 2026) : plus vieux, ils ne s'affichent plus et s'effacent de Firestore ═══
{const C='posts/salle-des-traders/comments/';
 const moiUid=await pa.evaluate(()=>sdtMoi()), adm=await pa.evaluate(()=>sdtAdmin());
 store[C+'vieux1']={uid:moiUid,pseudo:'Toi',texte:'Message d’il y a trois semaines',cree:Date.now()-21*864e5,m:{t:'img',k:'sdt-vieux1',w:64,h:32}};
 store['postImg/sdt-vieux1']={uid:moiUid,data:'iVBOR'};
 store[C+'vieux2']={uid:'u2',pseudo:'Eyniss',texte:'Message d’hier soir',cree:Date.now()-25*3600e3};
 store[C+'presque']={uid:'u2',pseudo:'Eyniss',texte:'Presque une journée',cree:Date.now()-864e5+2500};
 [C+'vieux1',C+'vieux2',C+'presque','postImg/sdt-vieux1'].forEach(x=>{ver[x]=++nver;pousser(x)});
 await pause(900);
 let f=(await lire(pa)).flux+' '+(await lire(pb)).flux;
 ok(!/trois semaines|hier soir/.test(f)&&/Presque une journée/.test(f),'un message de plus de 24 heures ne s’affiche plus, chez personne ; un message de moins de 24 heures, si');
 await pause(2200);await pa.evaluate(()=>sdtVieillir());await pb.evaluate(()=>sdtVieillir());await pause(300);
 f=(await lire(pa)).flux+' '+(await lire(pb)).flux;
 ok(!/Presque une journée/.test(f),'un message qui passe ses 24 heures pendant qu’on lit s’en va de l’écran');
 await pa.evaluate(()=>{try{localStorage.removeItem('jd-sdt-purge')}catch(_){};SDT.purge=false;return sdtPurger()});await pause(500);
 ok(!store[C+'vieux1']&&!store['postImg/sdt-vieux1'],'la purge efface son vieux message de Firestore, avec sa photo');
 ok(adm?!store[C+'vieux2']:!!store[C+'vieux2'],adm?'un admin efface aussi ceux des autres':'un membre ne touche pas aux messages des autres');
 await pb.evaluate(()=>{try{localStorage.removeItem('jd-sdt-purge')}catch(_){};SDT.purge=false;return sdtPurger()});await pause(500);
 ok(!store[C+'vieux2']&&!store[C+'presque'],'chacun efface les siens : plus aucun message de plus de 24 heures dans Firestore');
 const fresh=Object.keys(store).filter(k=>k.startsWith(C)).length;
 ok(fresh>0,'les messages récents restent ('+fresh+')');
 const der=await pb.evaluate(()=>+localStorage.getItem('jd-sdt-purge')||0);
 ok(der>Date.now()-60e3,'un membre ne refait la purge qu’au bout de six heures (l’heure gardée sur l’appareil)');}


// ═══ 7. Les non lus sur l'onglet ═══
await pb.evaluate(()=>socOnglet('fil'));await pause(600);
await ecrire(pa,'Premier message pendant ton absence');await pause(1400);await ecrire(pa,'Et un deuxième');
await attendre(()=>pb.evaluate(()=>{const e=document.querySelector('#cm-tabs button[data-t="traders"] .cm-tab-n');return e&&!e.hidden&&e.textContent==='2'}),6000);
{const r=await pb.evaluate(()=>{const b=document.querySelector('#cm-tabs button[data-t="traders"]'),e=b.querySelector('.cm-tab-n');return {n:e.hidden?'':e.textContent,l:b.getAttribute('aria-label')}});
 ok(r.n==='2'&&/2 messages non lus/.test(r.l),'sur le Fil : « 2 » sur l’onglet de la salle ('+r.l+')');}
// (depuis le 7 novembre 2026, le signe de vie de la Communauté peut revenir, o = 'f' : « Là maintenant » du Fil, sphere.js —
// la salle ne le compte pas)
{const v=store['posts/salle-des-traders'].votes;ok(!v.u2||v.u2.o==='f','partie dans le Fil : sa présence dans la salle s’efface'+(v.u2?' (la Communauté : o = f)':''));
 const n=await pa.evaluate(()=>(typeof sdtPresents==='function'?sdtPresents():[]).map(x=>x.uid).join(','));ok(!/u2/.test(n),'la salle ne la compte plus ('+n+')');}
await pb.evaluate(()=>socOnglet('traders'));await pause(600);
ok(await pb.evaluate(()=>document.querySelector('#cm-tabs button[data-t="traders"] .cm-tab-n').hidden),'de retour dans la salle : plus de non lus');
// La molette sur la discussion (bug du 7 novembre 2026) : les messages défilent, puis la page une fois la liste au bout.
{const fait=()=>pa.evaluate(()=>{const f=document.getElementById('sdt-c-flux');let t=window.scrollY,q=f.parentElement;while(q){t+=q.scrollTop||0;q=q.parentElement}return {page:t,flux:f.scrollTop,max:f.scrollHeight-f.clientHeight}});
 await pa.evaluate(()=>{window.scrollTo(0,0);let q=document.getElementById('sdt-c-flux').parentElement;while(q){q.scrollTop=0;q=q.parentElement}sdtEnBas('c')});await pause(200);
 const z=await pa.evaluate(()=>{const r=document.getElementById('sdt-c-flux').getBoundingClientRect();return {x:r.left+r.width/2,y:Math.max(r.top+20,Math.min(r.bottom-20,innerHeight-40))}});
 await pa.mouse.move(z.x,z.y);const a0=await fait();
 await pa.mouse.wheel(0,500);await pause(500);const a1=await fait();
 ok(a1.page>a0.page+50,'la molette sur la discussion, la liste au bout : la page défile ('+a0.page+' → '+a1.page+' px)');
 if(a0.max>40){await pa.mouse.wheel(0,-120);await pause(400);const a2=await fait();ok(a2.flux<a1.flux||a2.page<a1.page,'vers le haut : les messages (ou la page) remontent')}}
await propre(pa,'la salle (Tom)');await propre(pb,'la salle (Eyniss)');

// ═══ 8. Le bloc du Mode Trading ═══
await pa.evaluate(()=>mtOuvrir());await pause(1500);
{const r=await pa.evaluate(()=>{const b=document.getElementById('mt-b-salle');return b?{t:b.textContent.slice(0,80),n:b.querySelectorAll('.sdt-msg').length,champ:!!document.getElementById('sdt-m-ta'),h:Math.round(b.getBoundingClientRect().height)}:null});
 ok(r&&/La salle des traders/.test(r.t)&&r.n>=4&&r.champ,'le bloc « La salle des traders » du Mode Trading : la même discussion ('+(r&&r.n)+' messages, '+(r&&r.h)+' px)');}
await pa.evaluate(()=>document.getElementById('mt-b-salle').scrollIntoView({block:'center'}));
await ecrire(pa,'Depuis le Mode Trading','m');
await attendre(async()=>(await lire(pb)).flux.includes('Depuis le Mode Trading'));
ok((await lire(pb)).flux.includes('Depuis le Mode Trading'),'écrit depuis le bloc : il arrive dans la Communauté');
await attendre(async()=>(await lire(pb)).liste.includes('Dans le Mode Trading'),40000);
if(!TEL)ok((await lire(pb)).liste.includes('Dans le Mode Trading'),'chez Eyniss : Tom est « Dans le Mode Trading »');
await pa.click('#sdt-m-ta');await pa.keyboard.press('Escape');await pause(200);
ok(await pa.evaluate(()=>MT.ouvert&&document.activeElement&&document.activeElement.id==='sdt-m-flux'),'Échap dans le champ du bloc : on quitte le champ, le Mode Trading reste ouvert');
await pa.screenshot({path:DOSSIER+'shots/sdt_mt'+(CLAIR?'_clair':'')+'_'+W+'.png'});
await propre(pa,'le Mode Trading');
await pa.evaluate(()=>mtFermer());await pause(2600);
ok(await pa.evaluate(()=>!SDT.ici.m),'le Mode Trading fermé : le bloc n’est plus là');

// ═══ 9. Sans pseudo ═══
await pb.evaluate(()=>{getUserData().social.pseudo='';SDT.els=null;renderCommu()});await pause(400);
{const f=(await lire(pb)).form;ok(/Choisis ton pseudo/.test(f)&&!(await lire(pb)).champ,'sans pseudo : « Choisir mon pseudo », pas de champ');}
await pb.evaluate(()=>{getUserData().social.pseudo='Eyniss';SDT.els=null;renderCommu()});

// ═══ 10. Jamais une publication ═══
{const r=await pa.evaluate(()=>{soc.onglet='fil';soc.posts=null;renderCommu();return new Promise(ok=>setTimeout(()=>ok({fil:!!document.querySelector('#sf-p-salle-des-traders'),posts:(soc.posts||[]).some(p=>p.id==='salle-des-traders')}),900))});
 ok(!r.fil&&!r.posts,'la salle n’apparaît jamais dans le Fil');}
ok(!refus.length,'aucune écriture refusée par les règles'+(refus.length?' : '+refus.join(', '):''));
ok(A.natives+B.natives===0,'rien de natif (aucune fenêtre du navigateur)');
const errs=[...A.errs,...B.errs].filter(e=>!/favicon|ERR_|net::/.test(e));
ok(!errs.length,'aucune erreur'+(errs.length?' : '+errs.slice(0,3).join(' | '):''));
await A.fin();await B.fin();
console.log(echecs?echecs+' échec(s)':'NO ERRORS');
