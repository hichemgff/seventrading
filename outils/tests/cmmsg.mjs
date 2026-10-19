// Les messages privés de la Communauté (outils/communaute/messages.*) sur un Firestore simulé (sfmock.mjs, opts.dm) :
// la boîte (principale et demandes, le point « non lu », le badge de la barre), une conversation (le fil, les jours et les
// heures de Paris, « Vu »), écrire et envoyer, recevoir en direct, « écrit… », liker d'un double-clic, une demande
// (accepter, supprimer, bloquer), envoyer une publication à plusieurs traders, un nouveau message, le bouton « Message »
// d'un profil, la bulle d'un message reçu ailleurs, Échap, la règle Firestore absente, rien de natif ni qui déborde ;
// les envois difficiles (le premier message pendant que la conversation se crée, un message refusé, un message perdu
// « Pas arrivé · Renvoyer », un message retiré, la lecture refusée et son bandeau).
//   node cmmsg.mjs 1440 900   (et 390 844)
import {ouvrir,empireGros} from './base.mjs';
import {communaute} from './sfmock.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),TEL=W<760;
let echecs=0;const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c){echecs++;process.exitCode=1}};
const {p,errs,fin}=await ouvrir(+(process.env.JD_PORT||0)+8920+W%37,W,H,TEL);
let natives=0;p.on('dialog',d=>{natives++;d.dismiss().catch(()=>{})});
await empireGros(p);await communaute(p,{dm:true});
const pause=ms=>p.waitForTimeout(ms);
await p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;soc.public=null;soc.partage=null;renderCommu()});
await pause(2600);
const etat=()=>p.evaluate(()=>({o:soc.onglet,cid:CMM.cid,boite:CMM.boite,conv:document.documentElement.classList.contains('cmm-conv'),
  badge:(document.getElementById('cmx-n-msg')||{}).hidden?'':(document.getElementById('cmx-n-msg')||{}).textContent||''}));
const controle=()=>p.evaluate(()=>{const r=[],W=innerWidth;
  document.querySelectorAll('#cmm [title],#sf-prof [title]').forEach(e=>r.push('title'));
  document.querySelectorAll('#cmm select:not(.jd-sel)').forEach(()=>r.push('select natif'));
  if(document.documentElement.scrollWidth>W+1)r.push('la page déborde ('+document.documentElement.scrollWidth+')');
  document.querySelectorAll('#cmm *').forEach(e=>{const b=e.getBoundingClientRect();if(!b.width||!b.height)return;if(b.right>W+1||b.left<-1){let q=e.parentElement,coupe=false;
    while(q&&q!==document.body){if(/(auto|scroll|hidden|clip)/.test(getComputedStyle(q).overflowX)){coupe=true;break}q=q.parentElement}if(!coupe)r.push('sort : '+e.className)}});
  return r.slice(0,5)});

// ═══ 1. La boîte ═══
await p.waitForFunction(()=>Object.keys(CMM.convs).length>=3,null,{timeout:8000}).catch(()=>{});await pause(300);
const nl0=await p.evaluate(()=>cmmNonLus());
let E=await etat();
ok(nl0===2&&E.badge==='2','le badge des messages de la barre dit les conversations non lues, la demande comprise ('+E.badge+', '+nl0+')');
await p.click('#cmx-b-msg');await pause(1100);
E=await etat();
ok(E.o==='messages'&&!E.cid,'l’avion de la barre ouvre les messages ('+E.o+')');
const L1=await p.evaluate(()=>[...document.querySelectorAll('#cmm-l .cmm-c')].map(c=>({t:c.innerText.replace(/\s+/g,' '),nl:!!c.querySelector('.cmm-pt'),id:c.dataset.cid||c.getAttribute('data-cid')||''})));
ok(L1.length===2&&/Eyniss/.test(L1[0].t)&&L1[0].nl&&/SniperNQ/.test(L1[1].t)&&!L1[1].nl,'la boîte principale : Eyniss (non lu, en tête) puis SniperNQ ('+L1.map(x=>x.t.slice(0,40)+(x.nl?' •':'')).join(' | ')+')');
ok(/CPI demain/.test(L1[0].t),'chaque ligne montre le dernier message');
const seg=await p.evaluate(()=>[...document.querySelectorAll('.cmm-seg button')].map(b=>b.innerText.replace(/\s+/g,' ').trim()));
ok(seg.some(t=>/Demandes\s*1/.test(t)),'« Demandes » compte la demande de LeaScalp ('+seg.join(' / ')+')');
await p.fill('#cmm-q','snip');await pause(300);
ok(await p.evaluate(()=>{const l=[...document.querySelectorAll('#cmm-l .cmm-c')];return l.length===1&&/SniperNQ/.test(l[0].innerText)}),'la recherche filtre la boîte (« snip » → SniperNQ)');
await p.fill('#cmm-q','');await pause(300);

// ═══ 2. Une conversation ═══
await p.evaluate(()=>cmmChoisir('moi_u2'));await pause(1100);
E=await etat();
ok(E.cid==='moi_u2','un clic ouvre la conversation avec Eyniss');
const F1=await p.evaluate(()=>({n:document.querySelectorAll('#cmm-flux .cmm-m').length,moi:document.querySelectorAll('#cmm-flux .cmm-m.moi').length,
  jours:[...document.querySelectorAll('#cmm-flux .cmm-jour')].map(j=>j.innerText.trim()),h:document.querySelector('.cmm-f-n').innerText.replace(/\s+/g,' ')}));
ok(F1.n===5&&F1.moi===2,'le fil : 5 messages, dont 2 de moi ('+F1.n+', '+F1.moi+')');
ok(F1.jours.includes('Hier')&&F1.jours.some(j=>/Aujourd/.test(j)),'les jours séparent le fil (« '+F1.jours.join(' », « ')+' »)');
ok(/Eyniss/.test(F1.h)&&/suis/i.test(F1.h),'le haut dit qui et la relation (« '+F1.h+' »)');
const hParis=await p.evaluate(()=>{const c=window.__db['conversations/moi_u2/messages/m4'].cree;return {attendu:new Date(c).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Paris'}),
  vu:[...document.querySelectorAll('#cmm-flux .cmm-m-h,#cmm-flux time')].map(t=>t.textContent.trim())}});
ok(hParis.vu.includes(hParis.attendu),'les heures sont celles de Paris ('+hParis.attendu+' parmi '+hParis.vu.slice(-3).join(', ')+')');
await pause(400);
const lu=await p.evaluate(()=>({db:(window.__db['conversations/moi_u2'].lu||{}).moi,der:window.__db['conversations/moi_u2'].dernier.cree,nl:cmmNonLu(CMM.convs.moi_u2),pt:!!document.querySelector('#cmm-l .cmm-c[data-cid="moi_u2"] .cmm-pt')}));
ok(lu.db>=lu.der&&!lu.nl&&!lu.pt,'l’ouvrir la marque lue (lu.moi écrit, plus de point « non lu »)');
E=await etat();ok(E.badge==='1','le badge de la barre descend d’un (reste la demande : '+E.badge+')');
if(TEL)ok(E.conv,'au téléphone, la conversation passe par-dessus (html.cmm-conv)');

// écrire, envoyer
await p.click('#cmm-ta');await p.keyboard.type('Je reste à plat 5 minutes avant le CPI.');await pause(150);
ok(await p.evaluate(()=>!document.getElementById('cmm-env').disabled),'« Envoyer » s’allume quand on écrit');
await p.keyboard.press('Enter');await pause(900);
const env=await p.evaluate(()=>{const db=window.__db,k=Object.keys(db).filter(x=>/^conversations\/moi_u2\/messages\//.test(x)).map(x=>db[x]).filter(m=>/plat 5 minutes/.test(m.texte));
  return {n:k.length,uid:k[0]&&k[0].uid,der:db['conversations/moi_u2'].dernier.t,champ:document.getElementById('cmm-ta').value,bulle:[...document.querySelectorAll('#cmm-flux .cmm-m.moi')].pop().innerText}});
ok(env.n===1&&env.uid==='moi','Entrée envoie : le message est écrit dans conversations/moi_u2/messages');
ok(/plat 5 minutes/.test(env.der)&&env.champ==='','la conversation garde le dernier message, le champ se vide');
ok(/plat 5 minutes/.test(env.bulle),'la bulle paraît tout de suite dans le fil');

// recevoir en direct, « écrit… »
await p.evaluate(()=>{const db=window.__db;db['conversations/moi_u2'].ecrit={u2:Date.now()};window.__relancer()});await pause(500);
ok(await p.evaluate(()=>!!document.querySelector('.cmm-ec-t,.cmm-ecrit')),'« écrit… » quand l’autre écrit');
await p.evaluate(()=>{const db=window.__db,id='moi_u2',now=Date.now();db['conversations/'+id+'/messages/r1']={uid:'u2',texte:'Pareil, on en reparle après 🙌',cree:now};
  Object.assign(db['conversations/'+id],{dernier:{t:'Pareil, on en reparle après 🙌',uid:'u2',cree:now},maj:now,ecrit:{u2:0}});window.__relancer()});await pause(900);
const rec=await p.evaluate(()=>[...document.querySelectorAll('#cmm-flux .cmm-m.lui')].pop().innerText);
ok(/on en reparle/.test(rec),'un message reçu arrive en direct dans le fil');
ok(await p.evaluate(()=>!document.querySelector('.cmm-ec-t')),'« écrit… » s’efface quand le message arrive');

// liker d'un double-clic
await p.evaluate(()=>{const b=[...document.querySelectorAll('#cmm-flux .cmm-m.lui .cmm-bulle')].pop();b.dispatchEvent(new MouseEvent('dblclick',{bubbles:true}))});await pause(700);
const like=await p.evaluate(()=>({db:(window.__db['conversations/moi_u2/messages/r1'].aime||{}).moi,coeur:!!document.querySelector('#cmm-flux .cmm-m.lui:last-of-type .cmm-m-coeur,#cmm-flux .cmm-m[data-mid="r1"] .cmm-m-coeur')}));
ok(like.db===true&&like.coeur,'le double-clic like le message (aime.moi écrit, le cœur sous la bulle)');
let C=await controle();ok(!C.length,'la conversation : aucun title, rien de natif, rien qui déborde'+(C.length?' — '+C.join(' ; '):''));
await p.screenshot({path:'shots/cmmsg_conv_'+W+'.png'});

// Échap : le champ, puis la conversation, puis la rubrique d'avant
await p.click('#cmm-ta');await pause(100);
await p.keyboard.press('Escape');await pause(250);
E=await etat();ok(E.cid==='moi_u2'&&await p.evaluate(()=>document.activeElement.id!=='cmm-ta'),'Échap dans le champ le quitte (la conversation reste)');
await p.keyboard.press('Escape');await pause(400);
E=await etat();ok(!E.cid&&E.o==='messages','Échap ferme la conversation');
await p.keyboard.press('Escape');await pause(500);
E=await etat();ok(E.o==='fil','Échap revient à la rubrique d’avant ('+E.o+')');

// ═══ 3. Une demande ═══
await p.evaluate(()=>{cmmOuvrir();cmmBoite('d')});await pause(700);
const dem=await p.evaluate(()=>[...document.querySelectorAll('#cmm-l .cmm-c')].map(c=>c.innerText.replace(/\s+/g,' ')));
ok(dem.length===1&&/LeaScalp/.test(dem[0]),'« Demandes » : LeaScalp ('+dem.join(' | ')+')');
await p.evaluate(()=>cmmChoisir('moi_u4'));await pause(900);
const ban=await p.evaluate(()=>{const d=document.querySelector('.cmm-dem');return d?[...d.querySelectorAll('button')].map(b=>b.innerText.trim()):[]});
ok(ban.join(',')==='Bloquer,Supprimer,Accepter','une demande : Bloquer, Supprimer, Accepter, et pas de champ ('+ban.join(', ')+')');
ok(await p.evaluate(()=>!document.getElementById('cmm-ta')),'pas de champ avant d’accepter');
ok(await p.evaluate(()=>!(window.__db['conversations/moi_u4'].lu||{}).moi),'lire une demande ne dit pas « Vu » (lu.moi pas écrit)');
await p.click('.cmm-dem .cmm-cap.or');await pause(900);
const acc=await p.evaluate(()=>({ok:(window.__db['conversations/moi_u4'].ok||{}).moi,boite:CMM.boite,ta:!!document.getElementById('cmm-ta')}));
ok(acc.ok===true&&acc.boite==='p'&&acc.ta,'Accepter : ok.moi écrit, la conversation passe dans la boîte principale, le champ paraît');

// bloquer (le menu de la conversation), puis débloquer
await p.click('.cmm-menu .cm-menu-b');await pause(200);
await p.click('.cmm-menu .cm-menu-l .cm-danger');await pause(500);
ok(await p.evaluate(()=>!!document.querySelector('.jda-ov,.jda')),'Bloquer demande confirmation (fenêtre de la maison)');
await p.evaluate(()=>{const b=[...document.querySelectorAll('.jda-b button,.jda button')].find(x=>/Bloquer/.test(x.innerText));b&&b.click()});await pause(800);
const bl=await p.evaluate(()=>({db:(window.__db['conversations/moi_u4'].bloque||{}).moi,note:(document.querySelector('#cmm-bas .cmm-note')||{}).innerText||''}));
ok(bl.db===true&&/bloqué/.test(bl.note),'bloqué : bloque.moi écrit, le champ laisse place à la note');
await p.evaluate(()=>{const b=document.querySelector('#cmm-bas .cmm-cap');b&&b.click()});await pause(800);
ok(await p.evaluate(()=>!(window.__db['conversations/moi_u4'].bloque||{}).moi&&!!document.getElementById('cmm-ta')),'Débloquer rend le champ (bloque.moi effacé)');

// ═══ 4. Envoyer une publication ═══
await p.evaluate(()=>{socOnglet('fil')});await pause(1200);
await p.evaluate(()=>{const b=document.querySelector('#sf-p-p0 .cm-act-b[aria-label="Envoyer"]');b.scrollIntoView({block:'center'})});await pause(300);
await p.click('#sf-p-p0 .cm-act-b[aria-label="Envoyer"]');await pause(700);
ok(await p.evaluate(()=>!!document.querySelector('.cmm-env-f')),'l’avion d’une publication ouvre « Envoyer à »');
await p.evaluate(()=>{cmmSel('u2');cmmSel('u3')});await p.fill('#cmm-env-t','Regarde cette séance');await pause(200);
await p.evaluate(()=>cmmPartagerEnvoyer());await pause(1200);
const part=await p.evaluate(()=>['moi_u2','moi_u3'].map(id=>{const db=window.__db;return Object.keys(db).filter(k=>k.startsWith('conversations/'+id+'/messages/')).map(k=>db[k]).filter(m=>m.p).length}));
ok(part[0]>=1&&part[1]>=1,'la publication part dans les deux conversations ('+part.join(', ')+')');

// ═══ 5. Un nouveau message ═══
await p.evaluate(()=>cmmOuvrir());await pause(700);
await p.evaluate(()=>cmmNouveau());await pause(600);
await p.fill('#cmm-pk-q','marco');await pause(300);
const pk=await p.evaluate(()=>[...document.querySelectorAll('#cmm-pk-l .cmm-pk-r')].map(r=>r.innerText.replace(/\s+/g,' ')));
ok(pk.length>=1&&/Marco/.test(pk[0]),'« Nouveau message » cherche un trader (« marco » → '+pk.join(' | ')+')');
await p.evaluate(()=>{const b=document.querySelector('#cmm-pk-l .cmm-pk-r');b&&b.click()});await pause(900);
E=await etat();ok(E.cid==='moi_u5','choisir un trader ouvre sa conversation, vide ('+E.cid+')');
ok(await p.evaluate(()=>!!document.querySelector('#cmm-l .cmm-c.nv[data-cid="moi_u5"]')),'la boîte montre « Nouveau message » en tête');
await p.fill('#cmm-ta','Salut Marco, bravo pour le payout !');await p.keyboard.press('Enter');await pause(1000);
const nv=await p.evaluate(()=>{const c=window.__db['conversations/moi_u5'];return c?{m:c.membres.join(','),ok:(c.ok||{}).moi,n:Object.keys(window.__db).filter(k=>k.startsWith('conversations/moi_u5/messages/')).length}:null});
ok(nv&&nv.m==='moi,u5'&&nv.ok===true&&nv.n===1,'le premier message crée la conversation (membres, ok.moi) et son message');

// ═══ 6. « Message » d'un profil ═══
await p.evaluate(()=>sfProfil('u3'));await pause(1200);
await p.evaluate(()=>{const b=document.querySelector('.cm-pf-msg');b&&b.scrollIntoView({block:'center'})});
const b6=await p.$('.cm-pf-msg');ok(!!b6,'le profil d’un autre a « Message »');
if(b6){await b6.click();await pause(1000);E=await etat();ok(E.o==='messages'&&E.cid==='moi_u3','« Message » ouvre la conversation avec lui')}

// ═══ 7. La bulle d'un message reçu ailleurs ═══
await p.evaluate(()=>{cmmFermer();socOnglet('fil')});await pause(900);
await p.evaluate(()=>{const db=window.__db,id='moi_u2',now=Date.now();db['conversations/'+id+'/messages/r9']={uid:'u2',texte:'Le NQ a pris 120 points en 3 minutes',cree:now};
  Object.assign(db['conversations/'+id],{dernier:{t:'Le NQ a pris 120 points en 3 minutes',uid:'u2',cree:now},maj:now});window.__relancer()});await pause(1100);
const bul=await p.evaluate(()=>[...document.querySelectorAll('#ntf-banc .ntf-bul')].map(b=>b.innerText.replace(/\s+/g,' ')).join(' | '));
ok(/Eyniss/.test(bul)&&/120 points/.test(bul),'un message reçu sur le Fil arrive en bulle ('+bul.slice(0,90)+')');
E=await etat();ok(E.badge==='1','et le badge de la barre se rallume ('+E.badge+')');
const bb=await p.$('#ntf-banc .ntf-bul');
if(bb){await bb.click();await pause(1000);E=await etat();ok(E.o==='messages'&&E.cid==='moi_u2','un clic sur la bulle ouvre la conversation')}

C=await controle();ok(!C.length,'les messages : aucun title, rien de natif, rien qui déborde'+(C.length?' — '+C.join(' ; '):''));
await p.screenshot({path:'shots/cmmsg_fin_'+W+'.png'});
ok(natives===0,'aucune boîte native ('+natives+')');
console.log(errs.length?errs.slice(0,5).join('\n'):'NO ERRORS');
await fin();

// ═══ 8. La règle Firestore absente ═══
const R=await ouvrir(+(process.env.JD_PORT||0)+8921+W%37,W,H,TEL);
await empireGros(R.p);await communaute(R.p,{dm:true,dmKo:true});
await R.p.evaluate(()=>{switchView('commu');soc.onglet='fil';soc.posts=null;renderCommu()});await R.p.waitForTimeout(2200);
await R.p.evaluate(()=>cmmOuvrir());await R.p.waitForTimeout(900);
const ko=await R.p.evaluate(()=>({ko:CMM.ko,t:(document.getElementById('cmm')||{}).innerText||''}));
ok(ko.ko==='regle'&&/pas encore ouverte|règle/i.test(ko.t),'sans la règle « conversations », la messagerie le dit ('+ko.ko+')');
ok(R.errs.length===0,'sans la règle : aucune erreur de la page');
await R.fin();

// ═══ 9. Les envois difficiles (bug du 19 octobre 2026 : « je vois pas le message envoyé ») ═══
// Le Firestore simulé fait comme le vrai SDK : la conversation créée se voit tout de suite, Firestore la confirme plus tard
// (dmCourse) ; un message refusé se montre puis disparaît (dmRefusMsg) ; la lecture des messages refusée (dmLectureKo).
const D=await ouvrir(+(process.env.JD_PORT||0)+8922+W%37,W,H,TEL);
await empireGros(D.p);await communaute(D.p,{dm:true,dmCourse:450,dmRefusMsg:true,dmLectureKo:true});
const dp=ms=>D.p.waitForTimeout(ms);
await D.p.evaluate(()=>{window.__dmRefusMsg=false;window.__dmLectureKo=false;switchView('commu');soc.onglet='fil';soc.posts=null;renderCommu()});await dp(2200);
const vue=()=>D.p.evaluate(()=>({alerte:(document.querySelector('#cmm-flux .cmm-alerte')||{}).textContent||'',mKo:CMM.mKo,
  bulles:[...document.querySelectorAll('#cmm-flux .cmm-m:not(.ecrit) .cmm-bulle')].map(b=>b.textContent.trim()),
  boutons:[...document.querySelectorAll('#cmm-flux .cmm-reessai')].map(b=>b.childNodes[0].textContent.trim()),
  statut:(document.querySelector('#cmm-flux .cmm-st')||{}).textContent||''}));
const suivre=async ms=>{const T=[],t0=Date.now();while(Date.now()-t0<ms){T.push(await vue());await dp(90)}return T};
// a. le premier message d'une conversation : l'écoute attend que Firestore ait la conversation
await D.p.evaluate(()=>cmmAvec('u5'));await dp(900);
await D.p.fill('#cmm-ta','Salut Marco, bravo pour le payout');await D.p.keyboard.press('Enter');
let T=await suivre(2200), f=T[T.length-1];
ok(T.every(v=>!v.alerte&&!v.mKo),'le premier message : aucune alerte « ne se lisent pas » pendant que la conversation se crée ('+(T.find(v=>v.alerte||v.mKo)||{}).alerte+')');
ok(T.every(v=>v.bulles.includes('Salut Marco, bravo pour le payout')),'le premier message reste en vue du début à la fin');
ok(f.statut==='Envoyé'&&await D.p.evaluate(()=>Object.keys(window.__db).some(k=>k.startsWith('conversations/moi_u5/messages/'))),'il est « Envoyé » et chez Firestore ('+f.statut+')');
// b. un message que Firestore refuse : il ne disparaît pas, il dit « Non envoyé · Réessayer », et Réessayer l'envoie
await D.p.evaluate(()=>{window.__dmRefusMsg=true});
await D.p.fill('#cmm-ta','Celui-ci sera refusé');await D.p.keyboard.press('Enter');
T=await suivre(1300);f=T[T.length-1];
ok(T.every(v=>v.bulles.includes('Celui-ci sera refusé')),'un message refusé ne disparaît jamais, même un instant');
ok(f.boutons.includes('Non envoyé · Réessayer'),'il dit « Non envoyé · Réessayer » ('+f.boutons.join(', ')+')');
const tip=await D.p.evaluate(()=>(document.querySelector('#cmm-flux .cmm-reessai')||{getAttribute:()=>''}).getAttribute('data-tip'));
ok(/refusé/.test(tip||''),'sa bulle dit pourquoi ('+tip+')');
await D.p.evaluate(()=>{window.__dmRefusMsg=false});
await D.p.click('#cmm-flux .cmm-reessai');await dp(700);f=await vue();
ok(f.bulles.filter(x=>x==='Celui-ci sera refusé').length===1&&!f.boutons.length&&f.statut==='Envoyé','Réessayer l’envoie : une seule bulle, « Envoyé » ('+JSON.stringify(f)+')');
// c. la boîte annonce ton dernier message, Firestore ne l'a pas : « Pas arrivé · Renvoyer », six secondes après
await D.p.evaluate(()=>{const t=Date.now()-90e3;window.__db['conversations/moi_u6']={membres:['moi','u6'],cree:t,maj:t,dernier:{t:'Tu as vu le CPI ?',uid:'moi',cree:t},lu:{moi:t},ok:{moi:true},noms:{moi:'TomJedusor',u6:'QuantKid'}};window.__relancer()});
await dp(400);await D.p.evaluate(()=>cmmOuvrir('moi_u6'));await dp(1500);
f=await vue();ok(!f.boutons.length,'un message qui manque ne se dit pas tout de suite (on laisse à Firestore le temps de le donner)');
await dp(5600);f=await vue();
ok(f.bulles.includes('Tu as vu le CPI ?')&&f.boutons.includes('Pas arrivé · Renvoyer'),'puis il revient « Pas arrivé · Renvoyer » ('+JSON.stringify(f)+')');
await D.p.screenshot({path:'shots/cmmsg_perdu_'+W+'.png'});
await D.p.click('#cmm-flux .cmm-reessai');await dp(700);f=await vue();
ok(f.bulles.filter(x=>x==='Tu as vu le CPI ?').length===1&&!f.boutons.length&&f.statut==='Envoyé','Renvoyer : il part, une seule bulle, « Envoyé »');
ok(await D.p.evaluate(()=>Object.keys(window.__db).filter(k=>k.startsWith('conversations/moi_u6/messages/')).length===1),'et il est chez Firestore');
// d. retirer son dernier message : jamais « Pas arrivé »
await D.p.evaluate(()=>{window.jdConfirmer=async()=>true;const L=CMM.msgs[CMM.cid];cmmRetirer(L[L.length-1].id)});
T=await suivre(7400);
ok(T.every(v=>!v.boutons.length)&&!T[T.length-1].bulles.includes('Tu as vu le CPI ?'),'un message retiré part, sans jamais revenir « Pas arrivé »');
// e. la lecture des messages refusée : la conversation reste (le début, le champ), un bandeau et Réessayer
await D.p.evaluate(()=>{CMM_RELANCES.splice(0,9,120,160,200,240,280);window.__dmLectureKo=true;cmmOuvrir('moi_u2')});await dp(2400);
f=await vue();
ok(/ne se lisent pas/.test(f.alerte)&&/Réessayer/.test(f.alerte),'la lecture refusée : un bandeau et « Réessayer » ('+f.alerte.slice(0,60)+')');
ok(await D.p.evaluate(()=>!!document.querySelector('#cmm-flux .cmm-deb')&&!!document.getElementById('cmm-ta')),'le début de la conversation et le champ restent');
await D.p.screenshot({path:'shots/cmmsg_alerte_'+W+'.png'});
await D.p.evaluate(()=>{window.__dmLectureKo=false});
await D.p.click('#cmm-flux .cmm-alerte button');await dp(700);f=await vue();
ok(!f.alerte&&f.bulles.some(x=>/CPI demain/.test(x)),'Réessayer : les messages arrivent, le bandeau part');
const CD=await D.p.evaluate(()=>{const r=[];document.querySelectorAll('#cmm [title]').forEach(()=>r.push('title'));return r});
ok(!CD.length,'aucun title');
ok(D.errs.length===0,'les envois difficiles : aucune erreur de la page'+(D.errs.length?' — '+D.errs.slice(0,3).join(' | '):''));
await D.fin();
console.log(echecs?echecs+' échec(s)':'TOUT EST BON');
