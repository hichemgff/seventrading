// La Communauté sur l'accueil (outils/accueil/communaute.*) : le pupitre « La Communauté » sous le bandeau « Bonjour ».
// Sur le Firestore simulé (sfmock.mjs) — jamais le vrai Firebase.
//   node accueilcm.mjs [1440 900]   (et 390 844, 360 740 ; JD_CLAIR=1 pour le mode clair)
// Ce qui est prouvé : la place (sous le bandeau, au-dessus de #acc2 ; en Swing sous « Ta semaine »), les publications (les
// quatre dernières, trois sur un écran étroit : photo, pseudo, catégorie, texte, média, likes et commentaires) et leur ouverture
// en grand dans la Communauté (aussi quand le Fil la montre déjà, au clavier, ‹ › entre les cartes, Échap) ; le profil privé (ni
// sa publication ni sa journée, sauf pour un abonné accepté) ; aucun montant hors du net d'une séance publiée et du texte de son
// auteur ; rien d'un compte démo ; la ligne « maintenant » (qui a tradé, une salle ouverte, un défi reçu, les nouveautés) ; aucune
// lecture de plus quand la cloche a lu ; le chargement, la lecture courte, l'état vide (« Publier »), hors ligne, sans règle ;
// l'ancien thème et la vue d'un membre (rien) ; rien de natif, rien qui déborde.
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),tel=W<=640,clair=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(8952+(W===1440?0:W===390?1:W===360?2:3),W,H,false);
const natives=[];p.on('dialog',d=>{natives.push(d.message());d.dismiss()});
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const att=ms=>p.waitForTimeout(ms);
const sfx=W+(clair?'_clair':'');
await empireGros(p);
await communaute(p);
await p.evaluate(()=>{window.saveUserData=async d=>{userDataCache=d}});
// Une publication de payout (sans image : l'affiche, jamais son montant) et un profil privé qui publie et a tradé aujourd'hui.
await p.evaluate(()=>{
  const db=__db, now=Date.now(), auj=todayISO();
  db['posts/p8']={uid:'u6',pseudo:'QuantKid',texte:'Premier payout chez Apex, certifié. #payout',img:false,cree:now-2*60e3,votes:{u2:{l:true}},nCom:0,
    cat:'payout',pay:{id:'pz',f:'Apex',c:'Apex 50K',v:2400,d:auj,cert:true}};
  db['public/u8']={prive:true,autorises:[],stats:{jours:{[auj]:{pnl:420}}}};
  db['posts/p9']={uid:'u8',pseudo:'Sacha',texte:'Mon secret du jour, réservé à mes abonnés.',img:false,cree:now-60e3,votes:{},nCom:0};
});
await p.evaluate(async()=>{await notifLire()});
await p.evaluate(()=>switchView('home'));
await p.waitForFunction(()=>document.querySelectorAll('#acm .acm-l:not(.acm-l-sq) .acm-p').length>0,null,{timeout:12000}).catch(()=>{});
await att(900);

// ── 1. La place : juste sous le bandeau « Bonjour », au-dessus du trésor ──
const pl=await p.evaluate(()=>{const a=document.getElementById('acm'), h=document.querySelector('#view-home>.container>.home-hero'), c=document.getElementById('acc2');
  const ra=a.getBoundingClientRect(), rh=h.getBoundingClientRect(), rc=c.getBoundingClientRect();
  return {avant:a.previousElementSibling===h, apres:a.nextElementSibling===c, ordre:ra.top>=rh.bottom-1&&rc.top>=ra.bottom-1, vis:a.offsetHeight>0,
    titre:(a.querySelector('h2')||{}).textContent, lab:a.getAttribute('aria-labelledby'), sous:(a.querySelector('.acm-sous')||{}).textContent,
    tresor:c.firstElementChild&&c.firstElementChild.classList.contains('a2-tresor')}});
ok(pl.avant&&pl.apres&&pl.ordre&&pl.vis,'la section est juste sous le bandeau « Bonjour » et au-dessus de #acc2');
ok(pl.titre==='La Communauté'&&pl.lab==='acm-t'&&/publications/.test(pl.sous),'son titre et sa phrase grise : « '+pl.titre+' » — '+pl.sous);
ok(pl.tresor,'#acc2 commence toujours par le trésor (le bandeau et #acc2 ne changent pas)');

// ── 2. Les publications ──
const L=await p.evaluate(()=>[...document.querySelectorAll('#acm .acm-p')].filter(e=>e.offsetParent).map(e=>{const b=e.querySelector('.acm-p-b');
  return {pid:b.dataset.pid,nom:(e.querySelector('.acm-p-nom')||{}).textContent,cat:(e.querySelector('.acm-p-cat')||{}).textContent,
    t:(e.querySelector('.acm-p-t,.acm-m-q span')||{}).textContent||'',av:!!e.querySelector('.acm-p-q .acm-av'),m:(e.querySelector('.acm-p-m')||{}).className,
    f:(e.querySelector('.acm-p-f')||{}).textContent,lab:b.getAttribute('aria-label')}}));
const nAtt=tel||W<1100?3:4;
ok(L.length===nAtt,'les dernières publications : '+L.length+' cartes visibles (attendu '+nAtt+') — '+L.map(x=>x.nom).join(', '));
ok(L.every(x=>x.av&&x.nom&&x.cat&&/·/.test(x.cat)),'chaque carte : la photo, le pseudo, la catégorie et l’heure ('+L.map(x=>x.cat).join(' | ')+')');
const ordre=await p.evaluate(()=>Object.keys(__db).filter(k=>/^posts\/[^/]+$/.test(k)).map(k=>({id:k.slice(6),...__db[k]})).filter(x=>x.uid!=='u8').sort((a,b)=>b.cree-a.cree).map(x=>x.id));
ok(JSON.stringify(L.map(x=>x.pid))===JSON.stringify(ordre.slice(0,nAtt)),'les plus récentes d’abord, le profil privé écarté : '+L.map(x=>x.pid).join(','));
const cnt=await p.evaluate(()=>[...document.querySelectorAll('#acm .acm-p-b')].filter(b=>b.offsetParent).map(b=>{const d=__db['posts/'+b.dataset.pid];
  const nl=Object.keys(d.votes||{}).filter(k=>d.votes[k]&&d.votes[k].l).length;const sp=b.querySelectorAll('.acm-p-f>span');
  return +sp[0].textContent===nl&&+sp[1].textContent===(d.nCom||0)&&b.getAttribute('aria-label').includes(nl+' like')}));
ok(cnt.every(Boolean),'les likes et les commentaires de chaque carte sont ceux de Firestore (et dans son libellé)');
const med=await p.evaluate(()=>({se:!!document.querySelector('#acm .acm-p-m.k-seance .acm-cv path.l')&&!!document.querySelector('#acm .acm-p-m.k-seance .acm-m-net[data-montant="seance"]'),
  af:!!document.querySelector('#acm [data-pid="p8"] .acm-p-m.k-af .acm-cert.ok')}));
ok(med.se,'une séance : sa petite courbe et son net publié (data-montant="seance")');
ok(med.af,'un payout sans image : son affiche, « Certifié »');
if(!tel){
  await p.waitForFunction(()=>{const i=document.querySelector('#acm [data-pid="p2"] img.acm-im:not(.fd)');return i&&i.classList.contains('ok')&&/^data:image/.test(i.src)},null,{timeout:6000}).catch(()=>{});
  ok(await p.evaluate(()=>{const i=document.querySelector('#acm [data-pid="p2"] img.acm-im:not(.fd)');return !!(i&&i.classList.contains('ok')&&/^data:image/.test(i.src)&&socImgCache.p2)}),'une image : chargée quand la carte est visible, gardée dans socImgCache');
}
// Aucun montant hors du net d'une séance publiée et du texte de son auteur ; rien de natif.
const mt=await p.evaluate(()=>{const a=document.getElementById('acm'),out=[];
  const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode())){if(n.parentElement.closest('[data-montant]'))continue;const t=n.textContent;if(/\$\s?\d|\d\s?\$|€/.test(t))out.push(t)}
  return {out,nat:a.querySelectorAll('select,input[type=checkbox],[title]').length}});
ok(!mt.out.length,'aucun montant hors d’une séance publiée et du texte de son auteur'+(mt.out.length?' — '+mt.out.join(' | '):''));
ok(mt.nat===0&&!natives.length,'rien de natif (ni liste de choix, ni case, ni bulle title, ni boîte du navigateur)');

// ── 3. Qui a tradé aujourd'hui : le profil privé n'y est pas, toi oui (ton compte réel) ──
const tr=await p.evaluate(()=>{const b=document.querySelector('#acm .acm-now-a');return b?{t:b.textContent,l:b.getAttribute('aria-label'),n:b.querySelectorAll('.acm-av').length}:null});
const nPub=await p.evaluate(()=>{const auj=todayISO();return Object.keys(__db).filter(k=>/^public\/u\d$/.test(k)&&!__db[k].prive&&__db[k].stats&&__db[k].stats.jours[auj]&&__db[k].stats.jours[auj].pnl).length});
ok(tr&&new RegExp('^'+(nPub+1)+' traders ont tradé aujourd’hui, toi compris').test(tr.l),'qui a tradé aujourd’hui : '+(tr&&tr.l)+' ('+nPub+' profils publics + toi ; le profil privé ne compte pas)');

// ── 4. Le profil privé : visible pour un abonné accepté seulement ──
await p.evaluate(async()=>{__db['public/u8'].autorises=['moi'];await notifLire()});await att(400);
ok(await p.evaluate(()=>{const b=document.querySelector('#acm .acm-p-b');return b&&b.dataset.pid==='p9'}),'abonné accepté : la publication du profil privé paraît (la plus récente)');
await p.evaluate(async()=>{__db['public/u8'].autorises=[];await notifLire()});await att(400);
ok(await p.evaluate(()=>!document.querySelector('#acm [data-pid="p9"]')),'plus abonné : elle repart');

// ── 5. Aucune lecture de plus quand la cloche a lu ──
// (seulement les lectures de la section : celles dont la pile passe par une fonction acm…)
const lec=await p.evaluate(async()=>{const F=window.fbFns,g=F.getDocs,d=F.getDoc,L=[],acm=()=>/\bacm[A-Z_]/.test(new Error().stack||'');
  F.getDocs=q=>{if(acm())L.push('L:'+q.path);return g(q)};F.getDoc=x=>{if(acm())L.push('D:'+x.path);return d(x)};
  ACM.sig={};document.querySelectorAll('#acm img[data-acm-pid]').forEach(i=>{delete i.dataset.l});
  ACM.sig={};acmMaj();await new Promise(r=>setTimeout(r,1500));F.getDocs=g;F.getDoc=d;return L});
ok(!lec.some(x=>/^L:/.test(x))&&lec.every(x=>/^D:postImg\//.test(x)),'la section ne lit rien de plus que la cloche (une image, et seulement si elle n’est pas déjà gardée) : '+(lec.join(', ')||'aucune'));

// ── 7. Ce qui se passe maintenant : une salle ouverte, un défi reçu, tes nouveautés — une seule chose, la plus utile ──
const nowB=()=>p.evaluate(()=>{const b=document.querySelector('#acm .acm-now-b');return b?{k:b.className,t:b.innerText.replace(/\s+/g,' '),l:b.getAttribute('aria-label')}:null});
await p.evaluate(()=>{const N=getUserData().notifs||(getUserData().notifs={});N.liste=[{id:'r1',t:'respect',pid:'p0',uids:['u2','u4'],n:2,ts:Date.now()},{id:'a1',t:'abonne',uid:'u5',ts:Date.now()},{id:'c1',t:'com',pid:'p0',n:2,tr:[{n:3}],ts:Date.now()}];N.vu=0;N.vuAct=0;acmMaj()});
let nb=await nowB();
ok(nb&&/k-nouv/.test(nb.k)&&/2 likes/.test(nb.t)&&/1 commentaire/.test(nb.t)&&/1 annotation/.test(nb.t)&&/1 nouvel abonné/.test(nb.t),'tes nouveautés : '+(nb&&nb.t));
await p.evaluate(async()=>{const lun=lgLundi();__db['public/u3'].lg={v:1,s:lun,p:0,g:null,df:{dfacm1:{k:'trades3',a:['moi'],deb:lun,fin:lgDec(lun,6),cree:Date.now()}}};await notifLire()});await att(300);
nb=await nowB();
ok(nb&&/k-defi/.test(nb.k)&&/SniperNQ te lance « 5 jours sans dépasser 3 trades »/.test(nb.t),'un défi reçu passe devant : '+(nb&&nb.t));
await p.evaluate(()=>{const t=Date.now()+20*60e3;NTF_AG.evts=[{id:'acm1',titre:'CPI m/m',pays:'USD',ts:t,impact:'High',prevu:'0.3%',prec:'0.2%'}];NTF_AG.t=Date.now();acmMaj()});
nb=await nowB();
ok(nb&&/k-salle/.test(nb.k)&&/Salle de marché ouverte/.test(nb.t)&&/dans 20 min/.test(nb.t)&&/Entrer/.test(nb.t),'une salle de marché ouverte passe devant tout : '+(nb&&nb.t));
ok(await p.evaluate(()=>{const e=document.querySelector('#acm .acm-now-b .acm-att');return e&&getComputedStyle(e).color}).then(c=>/255, 159, 67|201, 52, 0/.test(c||'')),'le compte à rebours à l’orange de ce qui attend');
await p.screenshot({path:S+'shots/acm_now_'+sfx+'.png',clip:await p.evaluate(()=>{const r=document.getElementById('acm').getBoundingClientRect();window.scrollBy(0,r.top-80);const q=document.getElementById('acm').getBoundingClientRect();return {x:Math.max(0,q.x),y:Math.max(0,q.y),width:Math.min(q.width,innerWidth),height:Math.min(q.height,innerHeight-q.y)}})});
await p.click('#acm .acm-now-b');await att(800);
ok(await p.evaluate(()=>currentView==='commu'&&soc.onglet==='salle'),'« Entrer » ouvre la salle de marché');
await p.evaluate(()=>{NTF_AG.evts=[];NTF_AG.t=Date.now();delete __db['public/u3'].lg;soc.public=null;soc.posts=null;soc.partage=null;getUserData().notifs.liste=[];if(typeof slSortir==='function')try{slSortir()}catch(e){}soc.onglet='fil';switchView('home')});
await p.evaluate(async()=>{await notifLire()});await att(800);
nb=await nowB();
ok(!nb&&await p.evaluate(()=>!!document.querySelector('#acm .acm-now-a')),'rien d’autre à dire : seulement qui a tradé aujourd’hui'+(nb?' — '+nb.t:''));

// ── 6. Ouvrir une publication en grand dans la Communauté ──
const p0=L[0].pid;
await p.click('#acm .acm-p-b[data-pid="'+p0+'"]');
await p.waitForFunction(pid=>{const v=document.querySelector('#cm-pv.on');return v&&v.querySelector('.cm-post[data-pid="'+pid+'"],#sf-p-'+pid)},p0,{timeout:6000}).catch(()=>{});
const ov=await p.evaluate(()=>({vue:currentView,on:!!document.querySelector('#cm-pv.on'),n:(document.querySelector('#cm-pv .cm-pv-n')||{}).textContent||'',dlg:!!document.querySelector('#cm-pv [role=dialog][aria-modal=true]')}));
ok(ov.vue==='commu'&&ov.on&&ov.dlg,'un clic ouvre la publication en grand dans la Communauté');
ok(ov.n==='1 / '+nAtt,'‹ › passent d’une carte de l’accueil à l’autre : « '+ov.n+' »');
await att(300);
if(!tel){await p.click('#cm-pv .cm-pv-bar .cm-rond[aria-label="Publication suivante"]');await att(500);
  ok(await p.evaluate(pid=>!!document.querySelector('#cm-pv.on .cm-post[data-pid="'+pid+'"],#cm-pv.on #sf-p-'+pid),L[1].pid),'› montre la carte suivante de l’accueil')}
await p.keyboard.press('Escape');await att(600);
const fo=await p.evaluate(()=>({on:!!document.querySelector('#cm-pv.on'),f:document.activeElement&&document.activeElement.closest&&!!document.activeElement.closest('#cm-tabs')}));
ok(!fo.on&&fo.f,'Échap la referme ; le focus revient à la rubrique de la Communauté');
await p.screenshot({path:S+'shots/acm_commu_'+sfx+'.png'});
// Le Fil est chargé maintenant : la carte ouvre quand même la publication en grand (pas le Fil qui la montre déjà).
await p.evaluate(()=>switchView('home'));await att(900);
const pid2=await p.evaluate(()=>{const b=[...document.querySelectorAll('#acm .acm-p-b')].filter(x=>x.offsetParent)[1];return b&&b.dataset.pid});
const dejaFil=await p.evaluate(()=>Array.isArray(soc.posts));
await p.focus('#acm .acm-p-b[data-pid="'+pid2+'"]');await p.keyboard.press('Enter');
await p.waitForFunction(pid=>!!document.querySelector('#cm-pv.on .cm-post[data-pid="'+pid+'"],#cm-pv.on #sf-p-'+pid),pid2,{timeout:6000}).catch(()=>{});
ok(dejaFil&&await p.evaluate(()=>!!document.querySelector('#cm-pv.on')),'au clavier (Entrée), et même quand le Fil est déjà chargé : la publication s’ouvre en grand');
await att(400);
await p.keyboard.press('Escape');await att(500);
ok(await p.evaluate(()=>!document.querySelector('#cm-pv.on')),'Échap la referme');
await p.evaluate(()=>switchView('home'));await att(900);
// « Ouvrir la Communauté » : le Fil
await p.click('#acm .acm-btn');await att(700);
ok(await p.evaluate(()=>currentView==='commu'&&soc.onglet==='fil'),'« Ouvrir la Communauté » ouvre le Fil');
await p.evaluate(()=>switchView('home'));await att(900);
// La Communauté chargée : la section reprend ses données (soc.posts, soc.public), le profil privé toujours écarté.
ok(await p.evaluate(()=>acmSource().d==='commu'&&!document.querySelector('#acm [data-pid="p9"]')),'la Communauté chargée : la section reprend ses données, sans le profil privé');

// ── 8. Rien d'un compte démo dans le réel ──
await p.evaluate(async()=>{const d=getUserData(),auj=todayISO(),h=svIsoDec(auj,-1);
  Object.values(d.accounts).forEach(a=>['challenge','funded'].forEach(ph=>{((a[ph]&&a[ph].days)||[]).forEach(x=>{if(x.date===auj)x.date=h});((a[ph]&&a[ph].tv&&a[ph].tv.trades)||[]).forEach(t=>{if(t.date===auj)t.date=h})}));
  d.accounts['DEMO-ACM']={propFirm:'Apex',size:50000,phase:'challenge',state:'active',demo:true,createdAt:auj+'T09:00:00Z',challenge:{target:3000,days:[{pl:640,date:auj,validated:true,notes:'',status:'',sessions:[],score:4}],tv:{trades:[{date:auj,t0:'09:40:00',t1:'09:52:00',ent:21400,sor:21432,sens:'L',qty:1,brut:640,sec:0}]}},funded:{target:250,days:[]}};
  ACM.sig={};acmMaj()});await att(400);
const dm=await p.evaluate(()=>{const b=document.querySelector('#acm .acm-now-a');return b?b.getAttribute('aria-label'):''});
ok(!/toi/.test(dm),'un compte démo qui a tradé aujourd’hui ne te compte pas parmi ceux qui ont tradé : '+dm);

// ── 9. L'état vide : une invitation à publier (jamais une séance démo) ──
const sauve=await p.evaluate(()=>{const s={};Object.keys(__db).filter(k=>/^posts\/[^/]+$/.test(k)).forEach(k=>{s[k]=__db[k];delete __db[k]});window.__postsSauves=s;return Object.keys(s).length});
await p.evaluate(async()=>{soc.posts=null;soc.public=null;await notifLire();ACM.sig={};acmMaj()});await att(400);
const vd=await p.evaluate(()=>{const e=document.querySelector('#acm .acm-etat');return e?{t:e.innerText.replace(/\s+/g,' '),b:(e.querySelector('button')||{}).textContent||''}:null});
ok(vd&&/Le Fil attend sa première publication/.test(vd.t)&&vd.b,'sans publication : « Le Fil attend sa première publication » et « '+(vd&&vd.b)+' »');
ok(vd&&!/aujourd/i.test(vd.b),'la séance proposée n’est jamais celle d’un compte démo (« '+(vd&&vd.b)+' »)');
await p.screenshot({path:S+'shots/acm_vide_'+sfx+'.png',clip:await p.evaluate(()=>{const r=document.getElementById('acm').getBoundingClientRect();window.scrollBy(0,r.top-80);const q=document.getElementById('acm').getBoundingClientRect();return {x:Math.max(0,q.x),y:Math.max(0,q.y),width:Math.min(q.width,innerWidth),height:Math.min(q.height,innerHeight-q.y)}})});
await p.click('#acm .acm-etat button');
await p.waitForFunction(()=>currentView==='commu'&&(CM.compoOuvert||!!document.querySelector('#soc-host .cm-compo.deplie')),null,{timeout:5000}).catch(()=>{});
ok(await p.evaluate(()=>currentView==='commu'&&soc.onglet==='fil'&&(CM.compoOuvert||!!document.querySelector('#soc-host .cm-compo.deplie'))),'le bouton ouvre le Fil, le compositeur prêt');
await p.evaluate(()=>{Object.assign(__db,window.__postsSauves);delete __db['public/u8'];delete __db['posts/p9'];soc.posts=null;soc.public=null;soc.partage=null;switchView('home')});

// ── 10. Le chargement (une première visite : rien de gardé sur l'appareil), puis la lecture courte, qui n'attend plus la cloche ──
await p.evaluate(()=>{Object.keys(localStorage).filter(k=>/^jd-acm-memo-/.test(k)).forEach(k=>localStorage.removeItem(k));ACM.memoU=null;ACM.memo=null;ACM.memoSig='';notif.posts=null;notif.pub=null;soc.posts=null;soc.public=null;ACM.propres=null;ACM.ko='';ACM.sig={};acmMaj()});
const ch=await p.evaluate(()=>({sq:!!document.querySelector('#acm .acm-l-sq'),busy:document.getElementById('acm').getAttribute('aria-busy'),st:(document.querySelector('#acm [role=status]')||{}).textContent}));
ok(ch.sq&&ch.busy==='true'&&/Chargement/.test(ch.st||''),'en attendant : un squelette immobile, aria-busy et « '+ch.st+' »');
await p.waitForFunction(()=>ACM.propres&&document.querySelectorAll('#acm .acm-l:not(.acm-l-sq) .acm-p').length>0,null,{timeout:12000}).catch(()=>{});
ok(await p.evaluate(()=>!!(ACM.propres&&ACM.propres.d==='propre'&&document.querySelectorAll('#acm .acm-l:not(.acm-l-sq) .acm-p').length)),'sans les données de la cloche : la lecture courte (12 publications et le profil de leurs auteurs) les montre');
// ── 10 bis. La visite suivante (7 novembre 2026 : « la section met 30 secondes à s'afficher ») : les dernières publications gardées
// sur l'appareil paraissent aussitôt, sans attendre aucune lecture, puis la lecture du jour les remplace.
const memo=await p.evaluate(async()=>{const k='jd-acm-memo-'+currentUser.uid,m=JSON.parse(localStorage.getItem(k)||'null');
  notif.posts=null;notif.pub=null;soc.posts=null;soc.public=null;ACM.propres=null;ACM.ko='';ACM.sig={};ACM.memoU=null;
  const F=window.fbFns,g=F.getDocs;let n=0;F.getDocs=async function(){n++;await new Promise(r=>setTimeout(r,2500));return g.apply(this,arguments)};
  const t0=performance.now();renderHome();let ms=null;
  for(let i=0;i<40&&ms==null;i++){await new Promise(r=>setTimeout(r,25));if(document.querySelectorAll('#acm .acm-l:not(.acm-l-sq) .acm-p').length)ms=Math.round(performance.now()-t0)}
  const avant={ms,src:acmSource()&&acmSource().d,busy:document.getElementById('acm').getAttribute('aria-busy'),lu:n};
  for(let i=0;i<80&&!(ACM.propres);i++)await new Promise(r=>setTimeout(r,100));
  F.getDocs=g;
  return {m:!!m&&m.v===1&&m.posts.length>0&&m.posts.length<=8&&m.pub.every(u=>!('pass' in u)&&!('suivis' in u)),avant,apres:acmSource()&&acmSource().d}});
ok(memo.m,'les dernières publications dessinées sont gardées sur l’appareil (8 au plus ; des auteurs, le pseudo, la photo et ce qui dit un profil privé)');
ok(memo.avant.ms!=null&&memo.avant.ms<600&&memo.avant.src==='memo'&&memo.avant.busy==='false','la visite suivante : les publications paraissent en '+memo.avant.ms+' ms, avant toute lecture ('+memo.avant.src+')');
ok(memo.apres==='propre','puis la lecture du jour les remplace ('+memo.apres+')');

// ── 11. Hors ligne, puis la connexion qui revient ; sans la règle ──
await p.context().setOffline(true);
await p.evaluate(()=>{Object.keys(localStorage).filter(k=>/^jd-acm-memo-/.test(k)).forEach(k=>localStorage.removeItem(k));ACM.memoU=null;ACM.memo=null;ACM.memoSig='';ACM.propres=null;notif.posts=null;notif.pub=null;acmRelire()});await att(500);
const hl=await p.evaluate(()=>(document.querySelector('#acm .acm-etat')||{}).innerText||'');
ok(/Hors ligne/.test(hl)&&/Réessayer/.test(hl),'hors ligne : « Hors ligne » et « Réessayer »');
await p.screenshot({path:S+'shots/acm_horsligne_'+sfx+'.png',clip:await p.evaluate(()=>{const r=document.getElementById('acm').getBoundingClientRect();window.scrollBy(0,r.top-80);const q=document.getElementById('acm').getBoundingClientRect();return {x:Math.max(0,q.x),y:Math.max(0,q.y),width:Math.min(q.width,innerWidth),height:Math.min(q.height,innerHeight-q.y)}})});
await p.context().setOffline(false);
await p.waitForFunction(()=>document.querySelectorAll('#acm .acm-l:not(.acm-l-sq) .acm-p').length>0,null,{timeout:8000}).catch(()=>{});
ok(await p.evaluate(()=>document.querySelectorAll('#acm .acm-l:not(.acm-l-sq) .acm-p').length>0&&!ACM.ko),'la connexion revient : la Communauté se relit d’elle-même');
await p.evaluate(()=>{const F=window.fbFns;window.__gd=F.getDocs;F.getDocs=async q=>{if(/^posts$/.test(q.path)){const e=new Error('Missing or insufficient permissions.');e.code='permission-denied';throw e}return window.__gd(q)};
  Object.keys(localStorage).filter(k=>/^jd-acm-memo-/.test(k)).forEach(k=>localStorage.removeItem(k));ACM.memoU=null;ACM.memo=null;ACM.memoSig='';ACM.propres=null;notif.posts=null;notif.pub=null;acmRelire()});await att(500);
const rg=await p.evaluate(()=>(document.querySelector('#acm .acm-etat')||{}).innerText||'');
ok(/pas encore ouverte/.test(rg)&&/règles/.test(rg),'sans la règle : « La Communauté n’est pas encore ouverte » et pourquoi');
await p.evaluate(async()=>{window.fbFns.getDocs=window.__gd;ACM.ko='';await notifLire();ACM.sig={};acmMaj()});await att(500);

// ── 12. Le mode Swing, l'ancien thème, la vue d'un membre ──
await p.evaluate(()=>jdModeChoisir('swing',{sans:1}));await att(1800);
const sw=await p.evaluate(()=>{const a=document.getElementById('acm');return {prev:a.previousElementSibling&&a.previousElementSibling.id,vis:a.offsetHeight>0&&!a.hidden,n:a.querySelectorAll('.acm-p').length}});
ok(sw.prev==='sw-salle'&&sw.vis&&sw.n>0,'en Swing : la section sous « Ta semaine » du cockpit');
await p.screenshot({path:S+'shots/acm_swing_'+sfx+'.png'});
await p.evaluate(()=>jdModeChoisir('scalping',{sans:1}));await att(1500);
ok(await p.evaluate(()=>{const a=document.getElementById('acm');return a.previousElementSibling&&a.previousElementSibling.classList.contains('home-hero')&&a.offsetHeight>0}),'revenu au Scalping : de nouveau sous le bandeau');
ok(await p.evaluate(()=>{const h=document.documentElement;h.classList.remove('v2');const d=getComputedStyle(document.getElementById('acm')).display;h.classList.add('v2');return d==='none'}),'l’ancien thème ne la montre pas (il garde son accueil)');
ok(await p.evaluate(()=>{adminVueOriginal={ud:{}};acmMaj();const c=document.getElementById('acm').hidden;adminVueOriginal=null;acmMaj();return c&&!document.getElementById('acm').hidden}),'la vue lecture seule d’un membre (admin) ne la montre pas');

// ── 13. Le clavier, un lecteur d'écran, rien qui déborde ──
await p.evaluate(()=>{const r=document.getElementById('acm').getBoundingClientRect();window.scrollBy(0,r.top-90)});await att(300);
await p.focus('#acm .acm-btn');await p.keyboard.press('Tab');
const t1=await p.evaluate(()=>document.activeElement.className);
await p.keyboard.press('Tab');
const t2=await p.evaluate(()=>document.activeElement.className);
ok(/acm-now-a/.test(t1)&&/acm-p-b/.test(t2),'au clavier : « Ouvrir la Communauté », qui a tradé, puis la première carte ('+t1+' → '+t2+')');
const a11y=await p.evaluate(()=>[...document.querySelectorAll('#acm .acm-p-b')].every(b=>b.tagName==='BUTTON'&&/Ouvrir la publication$/.test(b.getAttribute('aria-label')||'')&&b.querySelector('.acm-p-c[aria-hidden=true]'))
  &&document.querySelector('#acm .acm-l').getAttribute('aria-label')==='Les dernières publications');
ok(a11y,'un lecteur d’écran : une liste nommée, chaque carte un bouton qui dit tout (« … Ouvrir la publication »)');
const db=await p.evaluate(()=>{const a=document.getElementById('acm'),ra=a.getBoundingClientRect(),hors=[];
  a.querySelectorAll('*').forEach(e=>{if(!e.offsetParent||e.closest('svg'))return;const r=e.getBoundingClientRect();if(r.width&&(r.right>ra.right+1||r.left<ra.left-1))hors.push(e.className||e.tagName)});
  return {sw:document.documentElement.scrollWidth,iw:innerWidth,hors:hors.slice(0,5)}});
ok(db.sw<=db.iw&&!db.hors.length,'rien ne déborde ('+db.sw+' ≤ '+db.iw+')'+(db.hors.length?' — '+db.hors.join(', '):''));
if(tel){const cib=await p.evaluate(()=>[...document.querySelectorAll('#acm button')].filter(b=>b.offsetParent).filter(b=>b.getBoundingClientRect().height<36).map(b=>b.className));
  ok(!cib.length,'au doigt : des cibles de 36 px au moins'+(cib.length?' — '+cib.join(', '):''))}
await p.screenshot({path:S+'shots/acm_'+sfx+'.png'});
const e2=errs.filter(e=>!/ERR_INTERNET_DISCONNECTED|net::/.test(e));
ok(!e2.length,'aucune erreur de page'+(e2.length?' — '+e2.slice(0,3).join(' | '):''));
await fin();
