// Les notifications : les bugs trouvés le 31 octobre 2026 (un lecteur en a rangé 18, numérotés de 0 à 17, du plus grave au
// moins grave), un contrôle chacun sur le Firestore simulé de sfmock.mjs — hors ligne (getDocs rend le cache vide,
// metadata.fromCache), des lectures qui échouent, de la latence —, les points vérifiés en plus (le glissé au doigt, les
// changements d'heure, la synchro Tradovate réservée à Hichem, l'écoute des messages privés qui tombe) ; puis deux appareils
// sur un même Firestore simulé (transactions, écoute, écritures mises en file hors ligne comme le vrai SDK) : l'un hors ligne
// ouvre sa cloche, l'autre fait « Tout effacer », le premier revient (n° 13).
// La relecture du 31 octobre 2026 y a ajouté dix contrôles : l'Activité et une notification rangée avant le correctif (son
// enveloppe), l'Activité quittée pour la recherche, une position publiée en Swing, une mention datée par une horloge en avance,
// un clic pendant la vue d'un membre (une mention), l'écoute des messages qui attend de plus en plus, le même like relevé en
// même temps sur deux appareils, une écriture en route quand l'admin ouvre la vue d'un membre (celle des notifications et
// l'écriture entière).
//   node notifs.mjs [largeur hauteur]      (JD_CLAIR=1 : les captures du centre et d'une bulle en mode clair)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const att=ms=>new Promise(r=>setTimeout(r,ms));
let natives=0;
const {p,errs,fin}=await ouvrir(8640,W,H,false);
p.on('dialog',d=>{natives++;d.dismiss()});
const shot=n=>p.screenshot({path:S+'shots/notifs-'+M+(process.env.JD_CLAIR==='1'?'-clair':'')+'-'+n+'.png'});
await empireGros(p); await communaute(p,{});
await p.evaluate(()=>{
  const db=window.__db, now=Date.now();
  db['public/moi']={pseudo:'TomJedusor',visible:true};
  db['public/u2'].suivis=['moi']; db['public/u3'].suivis=['moi'];
  db['posts/pm']={uid:'moi',pseudo:'TomJedusor',texte:'Ma séance du matin',cree:now-10*60e3,votes:{u4:{l:true}},nCom:0};
  // une séance publiée sans texte : son enveloppe (SF_MARQUE puis le JSON) est tout le texte
  db['posts/pe']={uid:'moi',pseudo:'TomJedusor',texte:cmEnvTexte('',{cat:'seance'},{iso:todayISO(),n:3,net:120,pts:[0,50,120]}),cree:now-20*60e3,votes:{},nCom:0};
  db['reports/r1']={pid:'p1',uid:'u2',raison:'test',cree:now};
  // Hors ligne (window.__horsLigne), getDocs rend ce que le cache mémoire a (rien), avec metadata.fromCache ; une lecture qui
  // échoue (window.__ko = {collection: 1 ou un code}) ; de la latence (window.__lent = {collection: ms}).
  const F=window.fbFns, g=F.getDocs;
  F.getDocs=async function(q){
    const c=(q&&q.path)||'';
    if(window.__lent&&window.__lent[c])await new Promise(r=>setTimeout(r,window.__lent[c]));
    if(window.__ko&&window.__ko[c]){const e=new Error('lecture impossible');e.code=window.__ko[c]===1?'unavailable':window.__ko[c];throw e}
    if(window.__horsLigne&&/^(public|posts|reports|mentions)$/.test(c))return {size:0,empty:true,docs:[],forEach(){},metadata:{fromCache:true,hasPendingWrites:false}};
    const s=await g.apply(this,arguments);s.metadata={fromCache:false,hasPendingWrites:false};return s;
  };
  delete getUserData().notifs;
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
});
// Le premier relevé automatique (2,5 s après que la barre a vu la connexion).
await p.waitForFunction(()=>{const N=getUserData().notifs;return !!(N&&N.init)},null,{timeout:15000}).catch(()=>{});
await att(800);
const etat=()=>p.evaluate(()=>{const N=getUserData().notifs||{};return {ab:(N.abonnes||[]).slice().sort().join(','),L:(N.liste||[]).map(x=>x.t+':'+(x.uid||x.pid||'')),nl:notifNonLues()}});
const e0=await etat();
ok(e0.ab==='u2,u3'&&!e0.L.length,'premier relevé : la photo de l’existant (deux abonnés), rien d’annoncé ('+JSON.stringify(e0)+')');

// ── 0. Une lecture vide (le cache, hors ligne) ou ratée n'efface plus ce qui est retenu ──
await p.evaluate(async()=>{window.__horsLigne=true;await notifRafraichir()});
const a1=await etat();
await p.evaluate(async()=>{window.__horsLigne=false;await notifRafraichir()});
const a2=await etat();
ok(a1.ab==='u2,u3','[0] hors ligne, la lecture vide de public/ (le cache) ne vide pas la liste des abonnés retenue ('+a1.ab+')');
ok(!a2.L.some(t=>/^abonne/.test(t)),'[0] … et le réseau revenu, aucun « Nouvel abonné » pour les abonnés de toujours ('+a2.L.join(' ')+')');
await p.evaluate(async()=>{getUserData().notifs.liste=[];notif.pub=null;window.__ko={public:1};await notifRafraichir();window.__ko=null;await notifRafraichir()});
const a3=await etat();
ok(!a3.L.some(t=>/^abonne/.test(t)),'[0] le premier relevé de la visite qui échoue (public/ illisible) n’annonce rien au suivant ('+a3.L.join(' ')+')');
await p.evaluate(async()=>{delete getUserData().notifs;notif.posts=null;window.__ko={posts:1};await notifRafraichir();window.__ko=null;await notifRafraichir()});
const a4=await etat();
ok(!a4.L.some(t=>/^(respect|com)/.test(t)),'[0] le tout premier relevé sans les publications (lecture ratée) : au suivant, les likes déjà là ne sont pas annoncés ('+a4.L.join(' ')+')');
await p.evaluate(async()=>{currentUser.email='eyniss.bouzned@gmail.com';delete getUserData().notifs;window.__ko={reports:1};await notifRafraichir();window.__ko=null;await notifRafraichir()});
const a5=await etat();
ok(!a5.L.some(t=>/^signal/.test(t)),'[0] un admin dont la lecture des signalements a raté au premier relevé : rien d’annoncé pour ceux déjà là ('+a5.L.join(' ')+')');
// ── 3. Les signalements comptés par identifiant, pas par différence de nombre ──
await p.evaluate(async()=>{delete __db['reports/r1'];__db['reports/r2']={pid:'p0',uid:'u4',raison:'spam',cree:Date.now()};getUserData().notifs.liste=[];await notifRafraichir()});
const a6=await etat();
ok(a6.L.some(t=>/^signal/.test(t)),'[3] un signalement traité et un nouveau entre deux relevés : le nouveau est annoncé ('+a6.L.join(' ')+')');
await p.evaluate(()=>{currentUser.email='tom@jedusor.fr';getUserData().notifs.liste=[]});

// ── 3. Répondre sous sa propre publication ne se notifie pas à soi-même ──
await p.evaluate(async()=>{__db['posts/pm/comments/cm1']={uid:'moi',pseudo:'TomJedusor',texte:'Merci à tous',cree:Date.now()};__db['posts/pm'].nCom=1;await notifRafraichir()});
const c1=await etat();
ok(!c1.L.some(t=>/^com/.test(t)),'[3] répondre sous sa propre publication : aucune notification « Un nouveau commentaire » ('+c1.L.join(' ')+')');
const c2=await p.evaluate(async()=>{__db['posts/pm/comments/cm2']={uid:'u4',pseudo:'LeaScalp',texte:'Joli',cree:Date.now()+1};__db['posts/pm'].nCom=2;await notifRafraichir();
  const x=getUserData().notifs.liste.filter(x=>x.t==='com');return {n:x.length,b:x[0]?ntfContenu(x[0]).b.replace(/<[^>]+>/g,''):''}});
// (7 novembre 2026 : le commentaire nomme son auteur et cite son début — notifsuivis.mjs)
ok(c2.n===1&&/^LeaScalp a commenté « Ma séance du matin » : « Joli »\.$/.test(c2.b),'[3] … le commentaire d’un autre, oui, un seul, nommé ('+JSON.stringify(c2)+')');

// ── 2. Le texte d'une notification : jamais l'enveloppe JSON d'une publication ──
const t2=await p.evaluate(async()=>{getUserData().notifs.liste=[];__db['posts/pe'].votes={u5:{l:true}};
  __db['posts/pt']={uid:'u3',pseudo:'SniperNQ',texte:cmEnvTexte('@TomJedusor regarde ce setup',{cat:'analyse'},null),men:['moi'],cree:Date.now()-60e3,votes:{},nCom:0};
  await notifRafraichir();
  const L=getUserData().notifs.liste, r=L.find(x=>x.t==='respect'&&x.pid==='pe'), m=L.find(x=>x.t==='mention'&&x.pid==='pt');
  const t=x=>x?ntfContenu(x).b.replace(/<[^>]+>/g,''):'(aucune)';
  const a=m&&typeof cmxActItemHTML==='function'?cmxActItemHTML(m,0).replace(/<[^>]+>/g,''):'';
  return {r:t(r),m:t(m),a}});
ok(!/JDS|\{"/.test(t2.r)&&/ta séance/.test(t2.r),'[2] le like d’une séance publiée sans texte : « ta séance », jamais l’enveloppe ('+t2.r.slice(0,90)+')');
ok(t2.m!=='(aucune)'&&!/JDS|\{"|~\{/.test(t2.m)&&/regarde ce setup/.test(t2.m),'[2] la mention dans une publication à enveloppe : son texte seul ('+t2.m.slice(0,90)+')');
ok(!/JDS|\{"|~\{/.test(t2.a),'[2] … dans l’Activité aussi');
// Une notification rangée avant le correctif (son extrait porte l'enveloppe, parfois coupée à 40 caractères) : ni la cloche
// ni l'Activité ne la montrent (revue du 31 octobre 2026 : l'Activité lisait encore l'extrait brut).
const t2b=await p.evaluate(()=>{
  const x={id:'r-vieux',t:'respect',pid:'pm',uids:['u4'],n:1,ex:'⁣JDS:{"iso":"2026-10-30","n":3,"net":120,"pt…',ts:Date.now()};
  const y={id:'c-vieux',t:'com',pid:'pm',n:1,ex:'Une séance correcte sur le NQ ce mat⁣JD…',ts:Date.now()};
  const s=v=>v.replace(/<[^>]+>/g,'');
  return {act:typeof cmxActItemHTML==='function'?s(cmxActItemHTML(x,0))+' | '+s(cmxActItemHTML(y,0)):'',cloche:s(ntfContenu(x).b)+' | '+s(ntfContenu(y).b)}});
ok(t2b.act&&!/JDS|\{&quot;|\{"|⁣|JD…/.test(t2b.act)&&/ta séance/.test(t2b.act),'[2] l’Activité, une notification rangée avant le correctif : jamais l’enveloppe ('+t2b.act.slice(0,110)+')');
ok(!/JDS|\{"|⁣|JD…/.test(t2b.cloche),'[2] … ni dans la cloche, même coupée au milieu de la marque ('+t2b.cloche.slice(0,110)+')');

// ── 5. Un clic sur « X a liké » quand le Fil montre une autre section ──
await p.evaluate(()=>switchView('commu'));await att(2500);
await p.evaluate(()=>{if(typeof socOnglet==='function')socOnglet('fil');sf.sec='payouts';renderCommu()});await att(1200);
const g0=await p.evaluate(()=>!!document.querySelector('#soc-host #sf-p-pm'));
await p.evaluate(()=>notifAller('post','pm'));await att(3000);
const g1=await p.evaluate(()=>{const e=document.querySelector('#soc-host #sf-p-pm'),r=e&&e.getBoundingClientRect();
  return {grand:!!document.querySelector('#cm-pv.on'),fil:!!(r&&r.top<innerHeight&&r.bottom>0)}});
ok(!g0&&(g1.grand||g1.fil),'[5] un clic sur un like quand le Fil montre les payouts : la publication s’ouvre ('+JSON.stringify(g1)+')');
await p.evaluate(()=>{if(document.querySelector('#cm-pv.on'))cmPostFermer();sf.sec='tout';renderCommu()});await att(700);

// ── 1. L'Activité : sa pastille compte ce qu'elle montre, l'ouvrir ne marque pas le reste comme lu ──
const h1=await p.evaluate(async()=>{
  const d=getUserData(),N=notifEtat(d),now=Date.now();N.vu=now-5000;
  N.liste=[{id:'na-t1',t:'news-avant',ev:[{titre:'CPI m/m',ts:now+600000}],ets:now+600000,ts:now-1000},{id:'a-u2-t',t:'abonne',uid:'u2',ts:now-1000}];
  notifBadge();if(typeof cmxBadges==='function')cmxBadges();
  const pa=document.getElementById('cmx-n-act');
  const avant={act:pa&&!pa.hidden?pa.textContent:'0',cloche:notifNonLues()};
  cmxPanneau('act');await new Promise(r=>setTimeout(r,600));
  const ouvert={nl:notifNonLues(),possibles:notifBullesPossibles()};
  cmxPanneau('');await new Promise(r=>setTimeout(r,300));
  return {cmx:typeof CMX!=='undefined'&&!!CMX.on,avant,ouvert,apres:notifNonLues()}});
ok(h1.cmx&&h1.avant.act==='1'&&h1.avant.cloche===2,'[1] la pastille de l’Activité ne compte que ce qu’elle montre : l’abonné, pas l’annonce ('+JSON.stringify(h1.avant)+')');
ok(h1.ouvert.nl===1&&h1.apres===1,'[1] ouvrir l’Activité ne marque pas l’annonce comme lue : la cloche la compte encore ('+JSON.stringify(h1)+')');
ok(h1.ouvert.possibles===false,'[4] aucune bulle pendant que l’Activité est ouverte');

// ── 14. Le focus du clavier dans l'Activité qui se redessine ──
const f2=await p.evaluate(async()=>{
  const N=getUserData().notifs,now=Date.now();
  N.liste=[{id:'f1',t:'abonne',uid:'u2',ts:now-3000},{id:'f2',t:'abonne',uid:'u3',ts:now-2000},{id:'f3',t:'abonne',uid:'u5',ts:now-1000}];
  cmxPanneau('act');await new Promise(r=>setTimeout(r,600));
  const b=document.querySelectorAll('#cmx-pan-act .cmx-ai-b')[1];if(!b){cmxPanneau('');return {b:false}}
  b.focus();const avant=document.activeElement===b;
  notifBadge();await new Promise(r=>setTimeout(r,200));
  const a=document.activeElement, dans=!!(a&&a.closest&&a.closest('#cmx-pan-act'));
  cmxPanneau('');return {b:true,avant,dans,tag:a?a.tagName:''}});
ok(f2.b&&f2.avant&&f2.dans,'[14] l’Activité qui se redessine garde le focus du clavier ('+JSON.stringify(f2)+')');
// L'Activité ouverte montre une nouveauté, puis la recherche prend sa place (sans la fermer d'abord) : ce qu'elle a montré est vu.
const h2=await p.evaluate(async()=>{
  const N=getUserData().notifs,now=Date.now();N.liste=[];N.vu=now-2000;N.vuAct=now-2000;
  cmxPanneau('act');await new Promise(r=>setTimeout(r,500));
  N.liste=[{id:'a-u5-r',t:'abonne',uid:'u5',ts:Date.now()}];notifBadge();await new Promise(r=>setTimeout(r,200));
  const montre=!!document.querySelector('#cmx-pan-act .cmx-ai');
  cmxPanneau('rech');await new Promise(r=>setTimeout(r,300));cmxPanneau('');await new Promise(r=>setTimeout(r,300));
  const n=typeof cmxActNonLues==='function'?cmxActNonLues():notifNonLues();N.liste=[];notifBadge();return {montre,n}});
ok(h2.montre&&h2.n===0,'[1] l’Activité quittée pour la recherche : ce qu’elle a montré est vu ('+JSON.stringify(h2)+')');

// ── 15. La bulle d'une mention ancienne dit son heure ──
const q2=await p.evaluate(async()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  notifBulle({id:'mn-vieux',t:'mention',k:'post',uid:'u3',pid:'p0',ex:'regarde',ts:Date.now()-2*3600e3});await new Promise(r=>setTimeout(r,300));
  const t=document.querySelector('#ntf-banc .ntf-bul[data-id="mn-vieux"] time');const r=t?t.textContent:'';
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());return r});
ok(q2==='il y a 2 h','[15] la bulle d’une mention ancienne dit son heure, pas « maintenant » ('+q2+')');

// ── 4. Aucune bulle par-dessus une fenêtre ouverte ; celles déjà là se rangent ──
await p.evaluate(()=>switchView('home'));await att(900);
const i1=await p.evaluate(async()=>{
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  const libre=notifBullesPossibles();
  const k=Object.keys(getUserData().accounts).find(k=>getUserData().accounts[k].state==='active');
  openAccountPage(k);await new Promise(r=>setTimeout(r,800));
  notifBulle({id:'tb1',t:'signal',n:1,ts:Date.now()});await new Promise(r=>setTimeout(r,300));
  sjOuvrir();await new Promise(r=>setTimeout(r,1200));
  const possible=notifBullesPossibles(), reste=!!document.querySelector('#ntf-banc .ntf-bul:not(.sort)');
  sjFermer(true);await new Promise(r=>setTimeout(r,500));
  notifBulle({id:'tb2',t:'signal',n:1,ts:Date.now()});await new Promise(r=>setTimeout(r,300));
  document.documentElement.classList.add('eq-actif');await new Promise(r=>setTimeout(r,1000));
  const resteEq=!!document.querySelector('#ntf-banc .ntf-bul:not(.sort)');document.documentElement.classList.remove('eq-actif');
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return {libre,possible,reste,resteEq}});
ok(i1.libre===true,'(les bulles sont possibles hors des fenêtres)');
ok(i1.possible===false,'[4] aucune bulle pendant « Saisir ma séance » (une fenêtre aria-modal) ('+JSON.stringify(i1)+')');
ok(i1.reste===false,'[4] la bulle déjà là se range quand « Saisir ma séance » s’ouvre');
ok(i1.resteEq===false,'[4] … et quand l’équation s’ouvre');

// ── 6. Le ménage des clés « une seule fois » (notifs.nv) : chacun les siennes ──
const k6=await p.evaluate(()=>{
  const d=getUserData(),N=notifEtat(d),now=Date.now();N.nv=N.nv||{};delete N.annonces;
  N.nv['tvn:live|123']=now-11*864e5;N.nv['cv:APE-1-C|o-2026-10-01']=now-11*864e5;N.nv['sw:s:pos1']=now-11*864e5;N.nv['a:1']=now-11*864e5;
  NTF_AG.evts=[{titre:'CPI m/m',pays:'USD',impact:'High',ts:now+10*60000}];NTF_AG.sem=null;NTF_AG.t=now;
  notifAnnonces();
  const r={tvn:!!N.nv['tvn:live|123'],cv:!!N.nv['cv:APE-1-C|o-2026-10-01'],sw:!!N.nv['sw:s:pos1'],a:!!N.nv['a:1'],annonce:N.liste.some(x=>x.t==='news-avant')};
  NTF_AG.evts=[];NTF_AG.t=now;N.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());return r});
ok(k6.annonce&&k6.tvn&&k6.cv&&k6.sw,'[6] le ménage des annonces ne touche pas les clés des autres modules (nouveau compte, compte, position) ('+JSON.stringify(k6)+')');
ok(!k6.a,'[6] … il efface bien ses propres clés de plus de dix jours');
const k6b=await p.evaluate(()=>{
  currentUser.email='hichemgff@gmail.com';
  const d=getUserData(),k=Object.keys(d.accounts).find(n=>d.accounts[n].displayName==='Apex 50K #3'),iso=todayISO(),N=notifEtat(d);
  N.liste=[];dbfFin(k,iso);const un=N.liste.filter(x=>x.t==='debrief').length;
  N.liste=N.liste.filter(x=>x.t!=='debrief');DBF.vus={};dbfFin(k,iso);const deux=N.liste.filter(x=>x.t==='debrief').length;
  currentUser.email='tom@jedusor.fr';N.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return {un,deux}});
ok(k6b.un===1,'(la séance finie arrive une fois en « Ta séance est prête »)');
ok(k6b.deux===0,'[6] effacée, puis la page rechargée : la même séance ne revient pas ('+JSON.stringify(k6b)+')');

// ── 7. Une publication sortie des 80 dernières de la Communauté ; 16. notifs.posts élagué ──
const k7=await p.evaluate(async()=>{
  const db=__db,now=Date.now(),N=getUserData().notifs;
  db['posts/pv']={uid:'moi',pseudo:'TomJedusor',texte:'Vieille séance sur le NQ',cree:now-5*864e5,votes:{u5:{l:true}},nCom:0};
  for(let i=0;i<85;i++)db['posts/q'+i]={uid:'u'+(4+i%4),pseudo:'Trader',texte:'Publication '+i,cree:now-3600e3-i*3600e3,votes:{},nCom:0};
  N.posts.pdel={v:['u2'],c:0};
  N.liste=[];await notifRafraichir();
  const avant=getUserData().notifs.liste.map(x=>x.t+':'+(x.pid||x.uid||''));
  db['posts/pv'].votes.u6={l:true};await notifRafraichir();
  const N2=getUserData().notifs;
  return {avant,apres:N2.liste.map(x=>x.t+':'+(x.pid||x.uid||'')),pdel:!!N2.posts.pdel}});
ok(!k7.avant.length,'(une vieille publication lue pour la première fois : ses likes d’avant sont la photo, rien d’annoncé) ('+k7.avant.join(' ')+')');
ok(k7.apres.includes('respect:pv'),'[7] un like sur une publication sortie des 80 dernières de la Communauté est notifié ('+k7.apres.join(' ')+')');
ok(!k7.pdel,'[16] une publication effacée sort de notifs.posts');
// Sans la règle « mentions » : une publication sortie des 80 dernières qui te tague (lue par men array-contains).
const k7c=await p.evaluate(async()=>{
  window.__mentionsKo=true;CMN.ko='';getUserData().notifs.liste=[];
  await notifRafraichir();   // la règle refuse : CMN.ko = 'regle' ; la première lecture des publications qui te taguent est une photo
  __db['posts/pvx']={uid:'u5',pseudo:'Marco.ES',texte:'@TomJedusor tu en penses quoi ?',men:['moi'],cree:Date.now()-6*864e5,votes:{},nCom:0};
  await notifRafraichir();
  const L=getUserData().notifs.liste.map(x=>x.id);
  window.__mentionsKo=false;CMN.ko='';getUserData().notifs.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return L});
ok(k7c.includes('mn-p-pvx'),'[7] sans la règle « mentions », une publication sortie des 80 dernières qui te tague est notifiée ('+k7c.join(' ')+')');
// Une publication qu'on vient de publier : suivie tout de suite, ses premiers likes s'annoncent.
const k7b=await p.evaluate(async()=>{
  const db=__db;db['posts/pn']={uid:'moi',pseudo:'TomJedusor',texte:'Toute neuve',cree:Date.now(),votes:{},nCom:0};
  if(typeof notifPostNeuf==='function')notifPostNeuf('pn');
  db['posts/pn'].votes={u3:{l:true}};getUserData().notifs.liste=[];await notifRafraichir();
  const L=getUserData().notifs.liste.map(x=>x.t+':'+(x.pid||''));getUserData().notifs.liste=[];return L});
ok(k7b.includes('respect:pn'),'(une publication toute neuve : son premier like arrive) ('+k7b.join(' ')+')');
// Une position publiée en mode Swing (swmPublier, sw-commu.js) : suivie tout de suite, comme une publication du Fil (revue du
// 31 octobre 2026 : sans notifPostNeuf, ses premiers likes n'étaient qu'une photo — le code d'avant les annonçait).
const k7d=await p.evaluate(async()=>{
  if(typeof swmPublier!=='function')return {swm:false};
  let ta=document.getElementById('sf-ta'),tmp=false;
  if(!ta){ta=document.createElement('textarea');ta.id='sf-ta';ta.style.display='none';document.body.appendChild(ta);tmp=true}
  const avant=new Set(Object.keys(__db).filter(k=>/^posts\/[^/]+$/.test(k)));
  ta.value='Ma position du jour sur le NQ';soc.envoi=false;
  await swmPublier();await new Promise(r=>setTimeout(r,300));
  if(tmp)ta.remove();
  const k=Object.keys(__db).find(k=>/^posts\/[^/]+$/.test(k)&&!avant.has(k));if(!k)return {publie:false};
  const pid=k.split('/')[1];
  __db[k].votes={u3:{l:true}};getUserData().notifs.liste=[];await notifRafraichir();
  const L=getUserData().notifs.liste.map(x=>x.t+':'+(x.pid||''));getUserData().notifs.liste=[];
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return {pid,like:L.includes('respect:'+pid)}});
ok(k7d.like,'[7] une position publiée en mode Swing : son premier like arrive aussi ('+JSON.stringify(k7d)+')');

// ── 8. Deux relevés qui se chevauchent : une mention, une fois ──
const k8=await p.evaluate(async()=>{
  window.__lent={public:150,mentions:350};
  __db['mentions/m1']={de:'u3',a:'moi',pid:'p0',t:'com',cid:'c9',ps:'SniperNQ',ex:'@TomJedusor regarde ça',cree:Date.now()};
  getUserData().notifs.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  const a=notifRafraichir();await new Promise(r=>setTimeout(r,30));const b=notifRafraichir();await Promise.all([a,b]);
  await new Promise(r=>setTimeout(r,600));window.__lent=null;
  return {liste:getUserData().notifs.liste.filter(x=>x.id==='mn-m1').length,bulles:document.querySelectorAll('#ntf-banc .ntf-bul[data-id="mn-m1"]').length}});
ok(k8.liste===1&&k8.bulles<=1,'[8] deux relevés qui se chevauchent : la mention une seule fois ('+JSON.stringify(k8)+')');
await shot('bulle');

// ── 9. Ce qui arrive cloche ouverte est vu ; le niveau du Pass s'y affiche ──
await p.evaluate(()=>{const N=getUserData().notifs;N.liste=[];N.vu=Date.now()-1000;notifBadge();document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove())});
await p.click('#hud-notif');await att(400);
await p.evaluate(async()=>{__db['posts/pm'].votes.u7={l:true};await notifRafraichir()});
const l1=await p.evaluate(()=>!!document.querySelector('#hud-notif-pop .ntf-i'));
await p.keyboard.press('Escape');await att(300);
const l2=await p.evaluate(()=>({nl:notifNonLues(),badge:document.getElementById('hud-notif-n').hidden?'éteint':document.getElementById('hud-notif-n').textContent}));
ok(l1&&l2.nl===0&&l2.badge==='éteint','[9] une notification arrivée cloche ouverte, vue, n’est plus « non lue » à la fermeture ('+JSON.stringify(l2)+')');
await p.click('#hud-notif');await att(400);
const l3=await p.evaluate(()=>{psNotifier({id:'ps-t1',t:'pass',quoi:'niveau',n:3,de:2,ts:Date.now()});return !!document.querySelector('#hud-notif-pop .ntf-i[data-id="ps-t1"]')});
await shot('centre');
await p.keyboard.press('Escape');await att(200);
ok(l3,'[9] le niveau du Pass qui monte, cloche ouverte, s’affiche dans le centre');
// Une mention dont l'auteur a l'horloge en avance (sa publication datée d'une heure plus tard) : vue, elle ne fait pas passer
// pour lu ce qui arrive ensuite (revue du 31 octobre 2026 : « vu » prenait son heure, et ne recule jamais).
const l4=await p.evaluate(async()=>{
  const N=getUserData().notifs;N.liste=[];N.vu=Date.now()-1000;notifBadge();
  __db['posts/pfut']={uid:'u3',pseudo:'SniperNQ',texte:'@TomJedusor regarde ça',men:['moi'],cree:Date.now()+3600e3,votes:{},nCom:0};
  await notifRafraichir();
  const m=getUserData().notifs.liste.find(x=>x.id==='mn-p-pfut');delete __db['posts/pfut'];
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return {m:!!m}});
await p.click('#hud-notif');await att(400);await p.keyboard.press('Escape');await att(300);
const l5=await p.evaluate(()=>{const N=getUserData().notifs,av=N.vu-Date.now();
  psNotifier({id:'ps-t2',t:'pass',quoi:'niveau',n:4,de:3,ts:Date.now()});
  const nl=notifNonLues();N.liste=[];notifBadge();document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());return {avance:av,nl}});
ok(l4.m&&l5.avance<=1000&&l5.nl===1,'[9] une mention datée par une horloge en avance : vue, elle ne rend pas « lu » ce qui arrive ensuite ('+JSON.stringify({l4,l5})+')');

// ── 10. Accepter une demande ailleurs que dans la cloche ──
const k10=await p.evaluate(async()=>{
  const d=getUserData();d.social.prive=true;d.social.autorises=['u2','u3'];__db['public/u4'].suivis=['moi'];
  getUserData().notifs.liste=[];await notifRafraichir();const avant={dem:notif.dem.slice(),nl:notifNonLues()};
  await sfRepondre('u4',true);
  const apres={dem:notif.dem.slice(),nl:notifNonLues()};
  d.social.prive=false;await notifRafraichir();getUserData().notifs.liste=[];notifBadge();
  return {avant,apres}});
ok(k10.avant.dem.includes('u4')&&!k10.apres.dem.includes('u4')&&k10.apres.nl===k10.avant.nl-1,'[10] accepter une demande depuis le Fil ou le profil la retire aussitôt de la cloche ('+JSON.stringify(k10)+')');

// ── 11. La vue lecture seule d'un membre (admin) : la cloche ne relève rien sur ses données ──
const k11=await p.evaluate(async()=>{
  currentUser.email='eyniss.bouzned@gmail.com';
  const nom='ACC-1-C';
  adminListe=[{uid:'m1',data:{__email:'membre@x.fr',accounts:{[nom]:{propFirm:'Apex',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-01T09:00:00Z',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}},
    notifs:{init:true,abonnes:[],posts:{},liste:[],vu:0,rep:0},social:{pseudo:'Membre'}}}];
  getUserData().notifs.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  adminOuvrirCompte('m1',nom);await new Promise(r=>setTimeout(r,400));
  __db['posts/pm'].votes.u3={l:true};
  await notifRafraichir();notifAnnonces();await new Promise(r=>setTimeout(r,500));
  const pendant={vue:adminVueActive(),bulles:document.querySelectorAll('#ntf-banc .ntf-bul').length,membre:(getUserData().notifs.liste||[]).length};
  adminQuitterVue();await new Promise(r=>setTimeout(r,500));
  await notifRafraichir();
  const apres=getUserData().notifs.liste.filter(x=>x.t==='respect'&&x.pid==='pm').length;
  currentUser.email='tom@jedusor.fr';getUserData().notifs.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return {pendant,apres}});
ok(k11.pendant.vue&&k11.pendant.bulles===0&&k11.pendant.membre===0,'[11] la vue lecture seule d’un membre : aucun relevé, aucune bulle, rien dans ses notifications ('+JSON.stringify(k11.pendant)+')');
ok(k11.apres===1,'[11] … le like reçu par l’admin arrive une fois, après la vue ('+k11.apres+')');
// Pendant la vue, un clic sur une carte du centre : la vue se quitte, même pour celles qu'un module mène lui-même (une mention).
const k11b=await p.evaluate(async()=>{
  currentUser.email='eyniss.bouzned@gmail.com';const out={};
  for(const x of [{t:'mention',k:'post',uid:'u3',pid:'pm',ex:'regarde',ts:Date.now()},{t:'abonne',uid:'u2',ts:Date.now()}]){
    // (la page Admin relit sa liste à la sortie d'une vue : celle du membre est reposée à chaque fois)
    adminListe=[{uid:'m1',data:{__email:'membre@x.fr',accounts:{'ACC-1-C':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-01T09:00:00Z',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}},
      notifs:{init:true,abonnes:[],posts:{},liste:[],vu:0,rep:0},social:{pseudo:'Membre'}}}];
    switchView('home');await new Promise(r=>setTimeout(r,200));
    adminOuvrirCompte('m1','ACC-1-C');await new Promise(r=>setTimeout(r,300));
    if(!adminVueActive()){out[x.t]='vue jamais ouverte';continue}
    try{(new Function(ntfAllerJS(ntfContenu(x).a)))()}catch(e){out.err=String(e.message)}
    await new Promise(r=>setTimeout(r,400));
    out[x.t]=adminVueActive()?'vue ouverte':'vue quittée';
    if(adminVueActive())adminQuitterVue();
    if(document.querySelector('#cm-pv.on')&&typeof cmPostFermer==='function')cmPostFermer();
    await new Promise(r=>setTimeout(r,300));
  }
  currentUser.email='tom@jedusor.fr';return out});
ok(k11b.mention==='vue quittée'&&k11b.abonne==='vue quittée','[11] un clic sur une notification pendant la vue d’un membre la quitte, une mention comprise ('+JSON.stringify(k11b)+')');
await p.evaluate(()=>{switchView('home')});await att(600);

// ── 12. Ce qu'un autre appareil change arrive à la pastille ──
const k12=await p.evaluate(async()=>{
  const d=getUserData(),N=notifEtat(d),now=Date.now();
  N.liste=[{id:'sy1',t:'abonne',uid:'u5',ts:now}];N.vu=now-60000;notifBadge();
  const nb=()=>{const b=document.getElementById('hud-notif-n');return b.hidden?0:+b.textContent};
  const avant=nb();
  JD_SYNC.base=jdCopie(d);JD_SYNC.baseC=jdCanon(JD_SYNC.base);JD_SYNC.v=0;
  const R=jdCopie(d);R.notifs.liste=[];R.notifs.vu=now;R._v=(Number(R._v)||0)+1;
  jdSyncRecu({exists:()=>true,data:()=>jdCopie(R),metadata:{hasPendingWrites:false,fromCache:false}});
  await new Promise(r=>setTimeout(r,500));
  const apres=nb();JD_SYNC.base=null;JD_SYNC.baseC='';JD_SYNC.v=0;
  return {avant,apres,liste:getUserData().notifs.liste.length}});
ok(k12.avant===1&&k12.liste===0&&k12.apres===0,'[12] « Tout effacer » sur un autre appareil : la pastille d’ici s’éteint aussitôt ('+JSON.stringify(k12)+')');

// ── 14. Le focus du clavier dans le centre de notifications ──
await p.evaluate(()=>{const N=getUserData().notifs,now=Date.now();
  N.liste=[{id:'f1',t:'abonne',uid:'u2',ts:now-3000},{id:'f2',t:'abonne',uid:'u3',ts:now-2000},{id:'f3',t:'abonne',uid:'u5',ts:now-1000}];notifBadge()});
await p.focus('#hud-notif');await p.keyboard.press('Enter');await att(500);
const f0=await p.evaluate(()=>{const a=document.activeElement;return !!(a&&a.closest&&a.closest('#hud-notif-pop'))});
await p.evaluate(()=>{const b=document.querySelector('#hud-notif-pop .ntf-i[data-id="f2"] .ntf-x');if(b)b.focus()});
await p.keyboard.press('Enter');await att(600);
const f1=await p.evaluate(()=>{const a=document.activeElement,i=a&&a.closest&&a.closest('.ntf-i');return {dans:!!(a&&a.closest&&a.closest('#hud-notif-pop')),id:i?i.getAttribute('data-id'):'',tag:a?a.tagName:''}});
await p.keyboard.press('Escape');await att(200);
ok(f0,'[14] la cloche ouverte au clavier : le focus entre dans le centre');
ok(f1.dans&&f1.id!=='f2','[14] la croix d’une notification : le focus passe à la voisine, pas au haut de la page ('+JSON.stringify(f1)+')');

// ── 15. « hier » ; les heures du centre ouvert avancent ──
const q1=await p.evaluate(()=>{
  const hier=ntfParis(Date.now()-864e5).iso;let t=Date.now()-864e5;while(ntfParis(t).iso===hier)t-=15*60e3;
  const ts=t-15*60e3;
  return {q:notifQuand(ts),age:Math.round((Date.now()-ts)/36e5*10)/10}});
ok(q1.age>=48||q1.q!=='hier','[15] une notification d’avant-hier soir ne dit pas « hier » ('+JSON.stringify(q1)+')');
await p.evaluate(()=>{const N=getUserData().notifs;N.liste=[{id:'tm1',t:'abonne',uid:'u2',ts:Date.now()-(59*60e3+25e3)}];notifBadge()});
await p.click('#hud-notif');await att(300);
const lireT=()=>p.evaluate(()=>{const t=document.querySelector('#hud-notif-pop .ntf-i[data-id="tm1"] time');return t?t.textContent:''});
const tm0=await lireT();await att(62000);const tm1=await lireT();
await p.keyboard.press('Escape');await att(200);
ok(tm0==='il y a 59 min'&&tm1==='il y a 1 h','[15] les heures du centre ouvert avancent ('+tm0+' → '+tm1+')');

// ── 17. Les mentions : pas de flot après une lecture ratée ; plus de 50 mots déjà vus ──
const k17=await p.evaluate(async()=>{
  const db=__db,N=getUserData().notifs,now=Date.now();
  delete N.men;delete N.menInit;delete N.menLu;N.liste=[];
  db['mentions/mvx']={de:'u4',a:'moi',pid:'p1',t:'com',cid:'cvx',ps:'LeaScalp',ex:'@TomJedusor vieux',cree:now-2*864e5};
  window.__ko={mentions:'unavailable'};await notifRafraichir();window.__ko=null;
  await notifRafraichir();
  const flot=getUserData().notifs.liste.filter(x=>x.t==='mention').map(x=>x.id);
  const N2=getUserData().notifs;N2.men=Array.isArray(N2.men)?N2.men:[];
  for(let i=0;i<55;i++){const id='mo'+String(i).padStart(2,'0');db['mentions/'+id]={de:'u5',a:'moi',pid:'p3',t:'com',cid:'c'+id,ps:'Marco.ES',ex:'@TomJedusor '+i,cree:now-3*864e5};N2.men.push('com:c'+id)}
  db['mentions/mzz']={de:'u6',a:'moi',pid:'p3',t:'com',cid:'czz',ps:'QuantKid',ex:'@TomJedusor neuf',cree:now};
  N2.liste=[];await notifRafraichir();await notifRafraichir();
  const neuf=getUserData().notifs.liste.some(x=>x.id==='mn-mzz');
  getUserData().notifs.liste=[];document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
  return {flot,neuf}});
ok(!k17.flot.length,'[17] la lecture des mentions ratée au premier relevé : au premier succès, pas de flot de mentions anciennes ('+k17.flot.join(' ')+')');
ok(k17.neuf,'[17] plus de 50 mentions déjà vues : la nouvelle est quand même lue');

// ── La synchro Tradovate n'est qu'à Hichem : ses notifications restées chez un autre membre se taisent ──
const k18=await p.evaluate(async()=>{
  const N=getUserData().notifs,now=Date.now();N.vu=now-60000;
  N.liste=[{id:'tvn-live|9',t:'tvx-compte',cle:'live|9',nom:'APEX-9',ts:now},{id:'tvp-K-1',t:'tvx-payout',k:'K',pid:'1',nom:'APEX-9',montant:1000,ts:now},{id:'t-ok',t:'abonne',uid:'u2',ts:now}];
  notifBadge();const nl=notifNonLues();
  notifOuvrir();await new Promise(r=>setTimeout(r,300));
  const cartes=[...document.querySelectorAll('#hud-notif-pop .ntf-i')].map(e=>e.getAttribute('data-id'));notifFermer();
  N.liste=[];notifBadge();return {nl,cartes}});
ok(k18.nl===1&&k18.cartes.length===1&&k18.cartes[0]==='t-ok','(synchro Tradovate réservée à Hichem) « Nouveau compte Tradovate » et « Payout détecté » restés chez un autre membre se taisent ('+JSON.stringify(k18)+')');

// ── Les messages privés : l'écoute qui tombe sur une erreur passagère repart seule ──
const k19=await p.evaluate(async()=>{
  const F=window.fbFns,o=F.onSnapshot;let n=0;
  // Les deux premières écoutes tombent : la deuxième attend plus longtemps que la première (5 s, puis 15 s) ; le réseau revenu
  // (« online »), elle repart tout de suite.
  F.onSnapshot=function(ref,next,err){if(ref&&ref.path==='conversations'&&n++<2){setTimeout(()=>err&&err(Object.assign(new Error('unavailable'),{code:'unavailable'})),10);return ()=>{}}return o.apply(this,arguments)};
  cmmArreter();CMM.essais=0;cmmDemarrer();await new Promise(r=>setTimeout(r,300));
  const apresErreur=!!CMM.on;
  await new Promise(r=>setTimeout(r,5600));
  const essais=CMM.essais||0, apres2=!!CMM.on;
  window.dispatchEvent(new Event('online'));await new Promise(r=>setTimeout(r,400));
  F.onSnapshot=o;
  return {apresErreur,apres2,essais,relance:!!CMM.on&&!!CMM.stop,n}});
ok(k19.relance,'(messages privés) l’écoute qui tombe sur une erreur passagère repart seule ('+JSON.stringify(k19)+')');
ok(k19.essais===2&&!k19.apres2,'(messages privés) … de plus en plus tard : la deuxième erreur attend 15 s, pas 5 ('+JSON.stringify(k19)+')');

// ── Les changements d'heure (Europe le 25 octobre, États-Unis le 1er novembre 2026) ──
const k20=await p.evaluate(()=>({
  avant:new Date(ntfNy('2026-10-30','08:30')).toISOString(),apres:new Date(ntfNy('2026-11-02','08:30')).toISOString(),fed:new Date(ntfNy('2026-11-04','14:00')).toISOString(),
  p1:ntfParis(Date.UTC(2026,9,23,12,30)).hm,p2:ntfParis(Date.UTC(2026,9,30,12,30)).hm,p3:ntfParis(Date.UTC(2026,10,2,13,30)).hm}));
ok(k20.avant==='2026-10-30T12:30:00.000Z'&&k20.apres==='2026-11-02T13:30:00.000Z'&&k20.fed==='2026-11-04T19:00:00.000Z','(changements d’heure) 8 h 30 à New York : 12:30 UTC avant le 1er novembre, 13:30 après ; la Fed à 19:00 UTC ('+JSON.stringify(k20)+')');
ok(k20.p1==='14:30'&&k20.p2==='13:30'&&k20.p3==='14:30','(changements d’heure) à l’heure de Paris : 14:30 le 23 octobre, 13:30 du 26 au 31, 14:30 en novembre');

// ── Le glissé d'une bulle au doigt (vers le haut au téléphone, vers la droite ailleurs) ──
const cdp=await p.context().newCDPSession(p);
await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:1});
const bulle=async()=>{await p.evaluate(()=>{document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());notifBulle({id:'d'+Date.now(),t:'signal',n:1,ts:Date.now()})});await att(700);
  return p.evaluate(()=>{const r=document.querySelector('#ntf-banc .ntf-bul').getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2}})};
const glisse=async(b,dx,dy,n=8)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x,y:b.y}]});
  for(let i=1;i<=n;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:b.x+dx*i/n,y:b.y+dy*i/n}]});await att(16)}
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await att(500)};
const reste=()=>p.evaluate(()=>!!document.querySelector('#ntf-banc .ntf-bul:not(.sort)'));
const tel=W<=640;
await glisse(await bulle(),0,70);const bas=await reste();
await glisse(await bulle(),tel?0:140,tel?-70:0);const renvoi=await reste();
await glisse(await bulle(),0,-12,3);await att(7000);const petit=await reste();
ok(bas,'(au doigt) glisser une bulle vers le bas ne la renvoie pas');
ok(!renvoi,'(au doigt) glisser vers '+(tel?'le haut':'la droite')+' la renvoie');
ok(!petit,'(au doigt) après un petit glissé, la bulle s’en va quand même au bout de six secondes');
await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});
await p.evaluate(()=>document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove()));
ok(!errs.length,'aucune erreur dans la page'+(errs.length?' : '+errs.slice(0,4).join(' | '):''));
await fin();

// ══ 13. Deux appareils, un même Firestore simulé ══
// Fidèle sur ce qui compte : une transaction relit le document et repart s'il a changé ; hors ligne, elle échoue
// (« unavailable ») ; un updateDoc hors ligne attend dans une file et part tel quel au retour du réseau (comme le vrai SDK) ;
// l'écoute reçoit chaque écriture (pas hors ligne).
const DB={}, APP=[];
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const appliquer=(d,champs)=>{Object.keys(champs).forEach(k=>{const v=champs[k],ch=k.split('.');let t=d;
  for(let i=0;i<ch.length-1;i++){t[ch[i]]=t[ch[i]]&&typeof t[ch[i]]==='object'?t[ch[i]]:{};t=t[ch[i]]}
  const f=ch[ch.length-1];if(v&&v.__inc!=null)t[f]=(Number(t[f])||0)+v.__inc;else if(v&&v.__del)delete t[f];else t[f]=clone(v)})};
const pousser=chemin=>setTimeout(()=>{APP.forEach(A=>{if(A.enLigne&&A.ecoute.has(chemin))A.p.evaluate(([c,v])=>window.__fsRecoit&&window.__fsRecoit(c,v),[chemin,DB[chemin]===undefined?null:DB[chemin]]).catch(()=>{})})},5);
async function appareil(port){
  const o=await ouvrir(port,W,H,false), A={p:o.p,errs:o.errs,fin:o.fin,enLigne:true,ecoute:new Set()};
  o.p.on('dialog',d=>{natives++;d.dismiss()});
  await o.p.exposeFunction('__fsN',(op,a)=>{
    if(op==='get')return DB[a]===undefined?null:clone(DB[a]);
    if(op==='ecoute'){A.ecoute.add(a);return DB[a]===undefined?null:clone(DB[a])}
    if(op==='update'){if(!DB[a.path])throw new Error('absent');const d=DB[a.path]=clone(DB[a.path]);appliquer(d,a.c);pousser(a.path);return 'ok'}
    if(op==='set'){if(a.merge){const d=DB[a.path]=clone(DB[a.path])||{};appliquer(d,a.v)}else DB[a.path]=clone(a.v);pousser(a.path);return 'ok'}
    if(op==='commit'){
      if(Object.keys(a.lus).some(k=>JSON.stringify(DB[k]===undefined?null:DB[k])!==a.lus[k]))return 'rejoue';
      a.ecrits.forEach(([c,q,v])=>{if(q==='set')DB[c]=clone(v);else{if(!DB[c])throw new Error('absent');const d=DB[c]=clone(DB[c]);appliquer(d,v)}pousser(c)});return 'ok'}
    if(op==='enLigne'){A.enLigne=!!a;if(a)A.ecoute.forEach(pousser);return 'ok'}
    return null});
  await o.p.evaluate(()=>{
    const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
    const cle=a=>a.filter(x=>typeof x==='string').join('/'), ref=(_,...a)=>({path:cle(a),id:a.filter(x=>typeof x==='string').slice(-1)[0]});
    const snap=(c,v,pend)=>({exists:()=>v!=null,data:()=>clone(v),metadata:{hasPendingWrites:!!pend,fromCache:!!window.__fsHL},id:c.split('/').pop()});
    const vide=()=>({size:0,empty:true,docs:[],forEach(){},docChanges:()=>[],metadata:{fromCache:!!window.__fsHL,hasPendingWrites:false}});
    const ecoutes={};
    window.__fsHL=false;window.__fsQ=[];
    window.__fsRecoit=(c,v)=>{if(window.__fsHL)return;(ecoutes[c]||[]).slice().forEach(cb=>{try{cb(snap(c,v))}catch(e){console.warn(e)}})};
    const hors=()=>Object.assign(new Error('Failed to get document because the client is offline.'),{code:'unavailable'});
    const fbTx={
      doc:ref,
      async runTransaction(_,fn){
        for(let essai=0;essai<5;essai++){
          if(window.__fsHL)throw hors();
          const lus={},ecrits=[];
          const t={async get(r){const v=await window.__fsN('get',r.path);lus[r.path]=JSON.stringify(v===undefined?null:v);return snap(r.path,v)},
            set(r,v){ecrits.push([r.path,'set',clone(v)]);return t},update(r,v){ecrits.push([r.path,'update',clone(v)]);return t}};
          const res=await fn(t);
          if(window.__fsHL)throw hors();
          if(await window.__fsN('commit',{lus,ecrits})==='rejoue')continue;
          return res;
        }
        throw Object.assign(new Error('Transaction aborted'),{code:'aborted'});
      },
      onSnapshot(r,cb){
        if(r.path.split('/').length%2){setTimeout(()=>cb(vide()),5);return ()=>{}}
        (ecoutes[r.path]=ecoutes[r.path]||[]).push(cb);
        window.__fsN('ecoute',r.path).then(v=>{if(!window.__fsHL)cb(snap(r.path,v))});
        return ()=>{ecoutes[r.path]=(ecoutes[r.path]||[]).filter(x=>x!==cb)};
      },
      updateDoc(r,champs){
        const c=clone(champs);
        if(window.__fsHL)return new Promise(res=>{window.__fsQ.push({path:r.path,c,res})});
        return window.__fsN('update',{path:r.path,c});
      },
      increment:n=>({__inc:n})
    };
    window.__fsEnLigne=async function(on){
      if(!on){window.__fsHL=true;await window.__fsN('enLigne',false);window.dispatchEvent(new Event('offline'));return}
      window.__fsHL=false;
      const Q=window.__fsQ.splice(0);
      for(const x of Q){try{await window.__fsN('update',{path:x.path,c:x.c})}catch(e){}x.res()}
      await window.__fsN('enLigne',true);
      window.dispatchEvent(new Event('online'));
    };
    window.fbDb={};window.fbTx=fbTx;
    window.fbFns=Object.assign({},window.fbFns||{},{doc:ref,collection:(_,...a)=>({path:cle(a)}),query:(c,...o)=>({path:c.path,o}),orderBy:()=>({}),limit:()=>({}),where:()=>({}),
      async getDocs(){return vide()},
      async getDoc(r){if(window.__fsHL)throw hors();return snap(r.path,await window.__fsN('get',r.path))},
      async setDoc(r,v,o){if(window.__fsHL)return new Promise(()=>{});return window.__fsN('set',{path:r.path,v:clone(v),merge:!!(o&&(o.merge||o.mergeFields))})},
      async addDoc(){return {id:'a'+Math.random().toString(36).slice(2,8)}},async deleteDoc(){},
      updateDoc:(r,c)=>fbTx.updateDoc(r,c),increment:n=>({__inc:n}),deleteField:()=>({__del:true}),
      onSnapshot:fbTx.onSnapshot,runTransaction:fbTx.runTransaction,signOut:async()=>{}});
  });
  APP.push(A);return A;
}
const t0=Date.now();
DB['users/moi']={onboarded:true,__email:'membre@example.com',_v:3,rules:{challenge:[],funded:[]},setup:{instrument:'NQ',clipSize:1},
  accounting:{months:[],expenses:[],payouts:[]},
  accounts:{'APX-C':{propFirm:'Apex Trader Funding',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-05',displayName:'Apex 50K',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}},
  social:{pseudo:'TomJ',visible:false},profil:{prenom:'Tom',nom:'J'},
  notifs:{init:true,menInit:true,vu:t0-3*3600e3,abonnes:[],posts:{},rep:0,men:[],nv:{},liste:[{id:'n1',t:'abonne',uid:'u8',ts:t0-2*3600e3},{id:'n2',t:'abonne',uid:'u9',ts:t0-90*60e3}]}};
const A=await appareil(8650), B=await appareil(8660);
for(const X of [A,B])await X.p.evaluate(async()=>{
  await enterApp({uid:'moi',email:'membre@example.com',displayName:''});await new Promise(r=>setTimeout(r,900));
  const o=document.getElementById('boot-overlay');if(o)o.style.display='none';document.getElementById('login-overlay').style.display='none';
  document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());
});
await att(3500);   // le premier relevé de chacun (rien de neuf : les collections sont vides)
const vue=X=>X.p.evaluate(()=>{const N=(getUserData()||{}).notifs||{},b=document.getElementById('hud-notif-n'),s=document.getElementById('sau-b');
  return {L:(N.liste||[]).map(x=>x.id).join(','),badge:b&&!b.hidden?b.textContent:'',echec:!!(s&&!s.hidden)}});
const srv=()=>((DB['users/moi'].notifs||{}).liste||[]).map(x=>x.id).join(',');
const v0=[await vue(A),await vue(B)];
ok(v0[0].L==='n1,n2'&&v0[1].L==='n1,n2'&&v0[0].badge==='2','(deux appareils) les deux voient les mêmes notifications ('+JSON.stringify(v0)+')');
// A, hors ligne, ouvre sa cloche ; B, en ligne, fait « Tout effacer » ; A revient.
await A.p.evaluate(()=>window.__fsEnLigne(false));
await A.p.click('#hud-notif');await att(500);await A.p.keyboard.press('Escape');await att(400);
await B.p.click('#hud-notif');await att(500);await B.p.click('#hud-notif-pop .ntf-tout');await att(500);await B.p.keyboard.press('Escape');
await att(900);
const s1=srv(), vB=DB['users/moi'].notifs.vu, hl=await vue(A);
await A.p.evaluate(()=>window.__fsEnLigne(true));
await att(3000);
const v1=[await vue(A),await vue(B)], s2=srv();
ok(!hl.echec,'[13] hors ligne, ouvrir la cloche n’affiche aucun échec d’enregistrement');
ok(s1===''&&s2===''&&v1[0].L===''&&v1[1].L==='','[13] « Tout effacer » sur un appareil pendant que l’autre est hors ligne : rien ne revient, ni au serveur ni sur les deux ('+JSON.stringify({s1,s2,v1})+')');
ok(v1[0].badge===''&&v1[1].badge==='','[13] … et les deux pastilles restent éteintes');
const vu1=DB['users/moi'].notifs.vu;
ok(vu1>=vB,'[13] « vu » ne recule jamais : celui de « Tout effacer » reste ('+(vu1-vB)+' ms)');
// Une notification arrivée sur B pendant que A, hors ligne, ouvre sa cloche.
await A.p.evaluate(()=>window.__fsEnLigne(false));
await B.p.evaluate(()=>{const d=getUserData(),N=notifEtat(d);N.liste=[{id:'n3',t:'abonne',uid:'u7',ts:Date.now()}].concat(N.liste);notifSauver(d);notifBadge()});
await att(700);
await A.p.click('#hud-notif');await att(500);await A.p.keyboard.press('Escape');await att(300);
await A.p.evaluate(()=>window.__fsEnLigne(true));
await att(3000);
const v2=[await vue(A),await vue(B)], s3=srv();
ok(s3==='n3'&&v2[0].L==='n3'&&v2[1].L==='n3','[13] la notification arrivée sur l’autre appareil pendant ce temps reste, des deux côtés ('+JSON.stringify({s3,v2})+')');
// Le même like relevé au même instant par les deux appareils, avant que l'un ait reçu l'écriture de l'autre (chacun son
// identifiant, l'instant y entre) : une seule notification (revue du 31 octobre 2026 : la fusion gardait les deux).
await Promise.all([A,B].map((X,i)=>X.p.evaluate(i=>{const d=getUserData(),N=notifEtat(d),t=Date.now();
  N.liste=[{id:'r-pz-'+(t+i),t:'respect',pid:'pz',uids:['u5'],n:1,ex:'Ma séance',ts:t+i}].concat(N.liste);notifSauver(d)},i)));
await att(2500);
const v3=[await vue(A),await vue(B)], s4=srv(), nR=s=>s.split(',').filter(x=>/^r-pz-/.test(x)).length;
ok(nR(s4)===1&&nR(v3[0].L)===1&&nR(v3[1].L)===1,'[13] le même like relevé en même temps sur les deux appareils : une seule notification ('+JSON.stringify({s4,v3})+')');
// Une écriture des notifications en route quand l'admin ouvre la vue lecture seule d'un membre (la transaction lit les
// données après son attente) : rien du membre n'entre dans le document de l'admin.
const k13b=await A.p.evaluate(async()=>{
  adminListe=[{uid:'m1',data:{__email:'membre@x.fr',accounts:{'MBR-C':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}},
    notifs:{init:true,vu:0,abonnes:['zz'],posts:{},liste:[{id:'chez-le-membre',t:'abonne',uid:'zz',ts:Date.now()}]},social:{pseudo:'Membre'}}}];
  const d=getUserData(),N=notifEtat(d);N.vu=Date.now();notifSauver(d);   // l'écriture part…
  adminOuvrirCompte('m1','MBR-C');                                       // … la vue s'ouvre pendant son trajet
  await new Promise(r=>setTimeout(r,1500));
  const vue=adminVueActive();adminQuitterVue();switchView('home');await new Promise(r=>setTimeout(r,300));
  return {vue}});
await att(1500);
const s5=srv(), ab5=(DB['users/moi'].notifs.abonnes||[]).join(',');
ok(k13b.vue&&!/chez-le-membre/.test(s5)&&!/zz/.test(ab5),'[13] une écriture en route quand l’admin ouvre la vue d’un membre : rien du membre dans son document ('+JSON.stringify({s5,ab5})+')');
// La même chose pour l'écriture entière (jdEcrire, l'anti-rebond vidé) : sa transaction lisait userDataCache après son attente.
const k13c=await A.p.evaluate(async()=>{
  adminListe=[{uid:'m1',data:{__email:'membre@x.fr',accounts:{'MBR-C':{propFirm:'Apex',size:50000,phase:'challenge',state:'active',createdAt:'2026-10-01',challenge:{target:3000,days:[]},funded:{target:250,days:[]}}},
    notifs:{init:true,liste:[]},social:{pseudo:'Membre'}}}];
  const d=getUserData();d.setup=Object.assign({},d.setup,{revue:Date.now()});
  saveUserData(d);const pr=saveVider();   // l'écriture entière part…
  adminOuvrirCompte('m1','MBR-C');        // … la vue s'ouvre pendant son trajet
  try{await pr}catch(_){}
  await new Promise(r=>setTimeout(r,800));
  const vue=adminVueActive();adminQuitterVue();switchView('home');await new Promise(r=>setTimeout(r,300));
  return {vue}});
await att(800);
const cpt=Object.keys(DB['users/moi'].accounts||{}).join(',');
ok(k13c.vue&&cpt==='APX-C','[13] l’écriture entière en route quand l’admin ouvre la vue d’un membre : son document garde ses comptes ('+JSON.stringify({vue:k13c.vue,comptes:cpt})+')');
const err2=A.errs.concat(B.errs).filter(e=>!/Save error/.test(e));
ok(!err2.length,'aucune erreur sur les deux appareils'+(err2.length?' : '+err2.slice(0,4).join(' | '):''));
ok(natives===0,'aucune boîte native ('+natives+')');
await A.fin();await B.fin();
