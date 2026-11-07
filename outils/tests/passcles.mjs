// Les clés secrètes du Pass (outils/communaute/pass-cles.js ; 31 octobre 2026, lot 2 du Pass inspiré du Prop Pass de Lucid : le
// « Have a secret key? » au langage de Minotor) : le champ « Une clé secrète ? » de l'onglet Coffres et ses cinq cas (une clé qui
// n'existe pas, déjà utilisée, épuisée, expirée, sans la règle Firestore) ; une clé qui donne un coffre (« Ouvrir maintenant », le
// panneau passe à ce coffre), des Mint’or, un objet (échangeable : jamais un objet de la piste, du treizième travail ni de départ) ; la récompense assainie (jamais d'alpha, 20 000 Mint’or et 5 coffres au plus) ;
// une clé déjà prise au serveur que le Pass ne connaît pas (sa récompense rendue) ; la transaction (n + 1, pris.<moi>) ; le panneau
// d'admin seulement pour un admin (créer — le code, le document conforme à la règle —, valider, la liste, copier, supprimer avec la
// fenêtre de l'app, sans la règle) ; rien de natif, aucun title, rien ne déborde, le mode clair.
//   node passcles.mjs [largeur hauteur]   (1440 900 ; aussi 390 844 ; JD_CLAIR=1 : en clair)
import {ouvrir,empireGros,S} from './base.mjs';
import {communaute} from './sfmock.mjs';
import {passDemo} from './passdemo.mjs';
const W=+(process.argv[2]||1440),H=+(process.argv[3]||900),mobile=W<760,clair=process.env.JD_CLAIR==='1';
const {p,errs,fin}=await ouvrir(9050+(W%11),W,H,false);
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
const shot=(n)=>p.screenshot({path:S+'shots/passcles_'+n+'_'+W+(clair?'_clair':'')+'.png'});
let natives=0;p.on('dialog',d=>{natives++;d.dismiss()});
// Les tâches du Minotor Pass qui se cochent toutes seules (7 novembre 2026) sont coupées : les Mint’or de ce test restent les siens.
await p.evaluate(()=>{window.JD_TACHES_AUTO=false});
await empireGros(p);await communaute(p,{dm:true});await passDemo(p);
// Les clés de la console (passCles/{code}), posées dans le Firestore simulé.
await p.evaluate(()=>{
  const now=Date.now(), J=864e5, k=(r,x)=>Object.assign({r,max:50,n:0,fin:now+30*J,pris:{},cree:now-J,par:'hichemgff@gmail.com',note:''},x||{});
  __db['passCles/MIDASAAAAA']=k({co:'or',n:1},{n:3});
  __db['passCles/HERMES2DR34']=k({dr:1500},{max:10});
  __db['passCles/ICAREOBJ23']=k({o:'k-egee'});
  // un objet de la piste (le titre du treizième travail) : une clé ne le donne jamais (pskObjetOk)
  __db['passCles/ARGOSPISTE']=k({o:'t-heracles'});
  __db['passCles/ARGOSFINIE']=k({dr:500},{fin:now-J});
  __db['passCles/OLYMPEPLEIN']=k({dr:500},{max:2,n:2,pris:{u2:now-J,u3:now-J}});
  __db['passCles/THESEERENDU']=k({dr:700},{max:5,n:1,pris:{moi:now-J}});
  __db['passCles/DELPHESTRICH']=k({dr:999999,g:5000,co:'inconnu',n:99});
  __db['passCles/CNOSSOSMAXI5']=k({co:'minotaure',n:40});
  window.__sv=0;const f=window.psSauverVite;window.psSauverVite=function(){window.__sv++;return f.apply(this,arguments)};
  // la 3D des coffres n'est pas l'objet de ce test (pass.mjs l'éprouve) : la vitrine montre son repli, rien ne charge three
  PS3.ko=true;
  switchView('commu');soc.onglet='pass';PSU.onglet='coffres';renderCommu();
});
await p.waitForTimeout(1500);
const cle=async(code)=>{
  await p.fill('#ps-cle-in',code);await p.click('#ps-cle-b');
  await p.waitForFunction(()=>!PSK.occ,null,{timeout:8000}).catch(()=>{});await p.waitForTimeout(250);
  return p.evaluate(()=>({m:(document.getElementById('ps-cle-m')||{}).textContent||'',ton:(document.getElementById('ps-cle-m')||{className:''}).className}));
};
const etat=()=>p.evaluate(()=>{const P=psEtat();return {dr:P.dr,co:Object.assign({},P.co),cles:Object.assign({},P.cles),inv:Object.keys(P.inv).length,g:psCalc().g,tx:window.__tx||0,sv:window.__sv}});
const controle=async(nom)=>{
  const R=await p.evaluate(()=>({t:document.querySelectorAll('#ps [title],#soc-host [title]').length,hx:document.documentElement.scrollWidth-document.documentElement.clientWidth,
    nat:document.querySelectorAll('#ps select,#ps input[type=checkbox]:not([hidden])').length,
    hors:(()=>{const W=document.documentElement.clientWidth;
      // un décor coupé par son cadre (le mot géant du pupitre, overflow:hidden) ne sort pas de l'écran
      const coupe=e=>{for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){const o=getComputedStyle(a).overflowX;if(o==='hidden'||o==='clip'){const r=a.getBoundingClientRect();return r.left>=-1&&r.right<=W+1}}return false};
      return [...document.querySelectorAll('#ps *')].filter(e=>{if(e.closest('#ps-piste,.ps-tabs,.ps-seg,.ps-plq,.ps-cofr,.psk-objs'))return false;const r=e.getBoundingClientRect();return r.width>0&&(r.right>W+1||r.left<-1)&&!coupe(e)}).slice(0,4).map(e=>e.className&&e.className.baseVal===undefined?e.className:e.tagName)})()}));
  ok(R.t===0&&R.nat===0,nom+' : aucune bulle title, rien de natif');
  ok(R.hx<=1,nom+' : pas de défilement horizontal ('+R.hx+')');
  ok(!R.hors.length,nom+' : rien ne sort de l’écran'+(R.hors.length?' ('+R.hors.join(', ')+')':''));
};

/* ── 1. Le champ « Une clé secrète ? » ── */
let R=await p.evaluate(()=>{const f=document.getElementById('ps-cle'), i=document.getElementById('ps-cle-in'), l=f&&f.querySelector('label'), m=document.getElementById('ps-cle-m');
  return {f:!!f,lab:l&&l.getAttribute('for'),labT:l&&l.textContent,ph:i&&i.placeholder,ml:i&&i.maxLength,ac:i&&i.getAttribute('autocomplete'),cap:i&&i.getAttribute('autocapitalize'),sp:i&&i.getAttribute('spellcheck'),
    role:m&&m.getAttribute('role'),b:(document.getElementById('ps-cle-b')||{}).textContent,dans:!!(f&&f.closest('.ps-cof-haut'))}});
ok(R.f&&R.lab==='ps-cle-in'&&/Une clé secrète \?/.test(R.labT||'')&&R.ph==='ARIANE-7KQ2X'&&R.ml===16&&R.ac==='off'&&R.cap==='characters'&&R.sp==='false'&&R.role==='status'&&R.b==='Déverrouiller'&&R.dans,
  'le champ « Une clé secrète ? » (étiquette, ARIANE-7KQ2X, 16 caractères, « Déverrouiller », un message lu)');
if(mobile){R=await p.evaluate(()=>{const r=document.getElementById('ps-cofr').getBoundingClientRect(), f=document.getElementById('ps-cle').getBoundingClientRect();return f.top>=r.bottom-1});ok(R,'au téléphone, la clé sous la rangée des coffres')}
else{R=await p.evaluate(()=>{const r=document.getElementById('ps-cofr').getBoundingClientRect(), f=document.getElementById('ps-cle').getBoundingClientRect();return f.left>=r.right-1&&f.top<r.bottom});ok(R,'au bureau, la clé à droite de la rangée des coffres')}
// sans 3D (ici PS3.ko), la vitrine est un dessin : elle ne promet pas de tourner (relecture du lot 2)
R=await p.evaluate(()=>{const h=document.getElementById('ps-cofd-v');return {ti:h.getAttribute('tabindex'),d:h.getAttribute('aria-describedby'),lab:h.getAttribute('aria-label'),
  aide:!!document.getElementById('ps-cofd-aide'),cur:getComputedStyle(h).cursor,ta:getComputedStyle(h).touchAction}});
ok(R.ti===null&&R.d===null&&!R.aide&&!/en 3D/.test(R.lab||'')&&/^Le coffre d/.test(R.lab||'')&&R.cur!=='grab'&&R.ta!=='pan-y','sans 3D, la vitrine est un dessin : ni au clavier, ni « en 3D », ni « Glisse… », ni la main (« '+R.lab+' », '+R.cur+')');
await controle('l’onglet des coffres');

/* ── 1 bis. La page redessinée pendant qu'on écrit sa clé (relecture du lot 2) ── */
// une synchro, minuit : le champ est refait et reprend son curseur — au bout du mot, ou au milieu
await p.click('#ps-cle-in');await p.keyboard.type('ARIA');
await p.evaluate(()=>{window.__inp=document.getElementById('ps-cle-in');document.getElementById('ps-corps').dataset.h='';psMajVue()});
await p.keyboard.type('NE-7KQ2X');
R=await p.evaluate(()=>({v:document.getElementById('ps-cle-in').value,f:document.activeElement&&document.activeElement.id,refait:document.getElementById('ps-cle-in')!==window.__inp}));
ok(R.refait&&R.v==='ARIANE-7KQ2X'&&R.f==='ps-cle-in','la page redessinée pendant qu’on écrit : le champ refait reprend son curseur, au bout (« '+R.v+' »)');
await p.fill('#ps-cle-in','ARIANE7KQ2X');await p.keyboard.press('Home');for(let i=0;i<6;i++)await p.keyboard.press('ArrowRight');
await p.evaluate(()=>{document.getElementById('ps-corps').dataset.h='';psMajVue()});
await p.keyboard.type('-');
R=await p.evaluate(()=>document.getElementById('ps-cle-in').value);
ok(R==='ARIANE-7KQ2X','… et au milieu du mot (« '+R+' »)');
// les portraits 3D arrivent pendant qu'on écrit : posés à la place des dessins, sans refaire la page ni le champ
await p.fill('#ps-cle-in','');await p.keyboard.type('ARIA');
R=await p.evaluate(()=>{const c=document.getElementById('ps-corps'), i=document.getElementById('ps-cle-in');
  c.dataset.h=psCorpsHTML(psCalc());
  // un portrait (une image d'un pixel), tel que ps3Portraits les laisse dans PS3.portraits
  window.__ppu=window.ps3PortraitUrl;window.ps3PortraitUrl=t=>t==='bronze'?'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7':'';
  psPortraitsPoser();
  return {meme:document.getElementById('ps-cle-in')===i,img:c.querySelectorAll('img.ps-co-bronze.ps-co-3d').length,svg:c.querySelectorAll('svg.ps-co-bronze').length,h:c.dataset.h===psCorpsHTML(psCalc())}});
await p.keyboard.type('NE-7KQ2X');
let v2=await p.evaluate(()=>document.getElementById('ps-cle-in').value);
ok(R.meme&&R.img>=1&&R.svg===0&&v2==='ARIANE-7KQ2X','les portraits 3D arrivent pendant qu’on écrit : posés à la place des dessins ('+R.img+'), le champ n’est pas refait (« '+v2+' »)');
ok(R.h,'… et l’empreinte de la page les suit : le prochain dessin ne refait rien pour eux');
await p.evaluate(()=>{window.ps3PortraitUrl=window.__ppu;document.getElementById('ps-corps').dataset.h='';psMajVue()});
await p.fill('#ps-cle-in','');

/* ── 2. Les cinq cas qui ne donnent rien ── */
let E0=await etat();
R=await cle('');ok(/Écris ta clé, par exemple ARIANE-7KQ2X/.test(R.m),'rien d’écrit : « Écris ta clé… » ('+R.m+')');
R=await cle('ARIANE-ZZZZZ');ok(R.m==='Cette clé n’existe pas. Vérifie les lettres.','une clé qui n’existe pas ('+R.m+')');
ok(await p.evaluate(()=>document.activeElement&&document.activeElement.id==='ps-cle-in'),'… le focus revient au champ');
R=await cle('a!');ok(R.m==='Cette clé n’existe pas. Vérifie les lettres.','une clé mal formée : la même phrase, sans lecture');
R=await cle('argos-finie');ok(/^Cette clé a expiré le (1er|\d{1,2}) [a-zéû]+( \d{4})?\.$/.test(R.m),'une clé expirée : « '+R.m+' »');
R=await cle('OLYMPE PLEIN');ok(R.m==='Cette clé a déjà servi à tout le monde.','une clé épuisée ('+R.m+')');
let E1=await etat();
ok(E1.dr===E0.dr&&JSON.stringify(E1.co)===JSON.stringify(E0.co)&&!Object.keys(E1.cles).length,'rien n’est donné, rien n’est noté');
R=await p.evaluate(()=>({o:__db['passCles/OLYMPEPLEIN'].n,a:__db['passCles/ARGOSFINIE'].n}));ok(R.o===2&&R.a===0,'les clés refusées restent telles quelles au serveur');

/* ── 3. Une clé qui donne un coffre ── */
E0=await etat();
R=await cle('midas-aaaaa');
let E=await etat();
ok(E.co.or===(E0.co.or||0)+1,'« MIDAS-AAAAA » (écrite en minuscules, avec son tiret) : un coffre de Midas de plus');
ok(E.cles.MIDASAAAAA>0&&E.sv>E0.sv,'la clé est notée dans ton Pass (P.cles), l’écriture part tout de suite (psSauverVite)');
R=await p.evaluate(()=>{const d=__db['passCles/MIDASAAAAA'];return {n:d.n,moi:d.pris&&d.pris.moi>0,toast:(document.querySelector('#ps-toast.on')||{}).textContent,m:document.getElementById('ps-cle-m').textContent,
  ouv:!!document.querySelector('#ps-cle-m .ps-cle-ouv'),cof:PSU.cof,pan:!!document.querySelector('#ps-cofd.c-or'),v:document.getElementById('ps-cle-in').value,g:psCalc().g}});
ok(R.n===4&&R.moi,'au serveur, en transaction : n + 1 (3 → 4) et pris.moi');
ok(/Clé déverrouillée · Coffre de Midas/.test(R.toast||'')&&/^Clé déverrouillée · Coffre de Midas/.test(R.m),'le message : « Clé déverrouillée · Coffre de Midas »');
ok(R.ouv&&R.cof==='or'&&R.pan,'« Ouvrir maintenant », et le panneau passe au coffre de Midas');
ok(R.v===''&&R.g===E0.g,'le champ se vide ; aucun alpha');
R=await p.evaluate(()=>{const h=s=>Math.round(document.querySelector(s).getBoundingClientRect().height);return {ouv:h('#ps-cle-m .ps-cle-ouv'),inp:h('#ps-cle-in'),b:h('#ps-cle-b'),fs:parseFloat(getComputedStyle(document.getElementById('ps-cle-in')).fontSize)}});
if(mobile)ok(R.inp>=44&&R.b>=44&&R.ouv>=40&&R.fs>=16,'au doigt : la clé et « Déverrouiller » à 44 px, « Ouvrir maintenant » à 40 ('+R.inp+', '+R.b+', '+R.ouv+' px ; le texte en '+R.fs+' px : iOS n’agrandit pas la page)');
else ok(R.ouv>=36&&R.inp>=38&&R.b>=38,'« Ouvrir maintenant » : 36 px au moins ('+R.ouv+' px)');
await shot('midas');
await p.click('#ps-cle-m .ps-cle-ouv');await p.waitForTimeout(500);
R=await p.evaluate(()=>{const o=document.getElementById('ps-ouv');return {on:!!o&&o.classList.contains('on'),co:psEtat().co.or||0}});
ok(R.on&&R.co===(E.co.or-1),'« Ouvrir maintenant » ouvre le coffre de Midas');
await p.keyboard.press('Escape');await p.waitForTimeout(500);
ok(await p.evaluate(()=>!document.getElementById('ps-ouv').classList.contains('on')),'Échap ferme l’ouverture');

/* ── 4. Déjà utilisée : ton Pass le sait, rien ne part ── */
E0=await etat();
R=await cle('MIDAS-AAAAA');E=await etat();
ok(R.m==='Tu as déjà utilisé cette clé.'&&E.tx===E0.tx&&E.co.or===E0.co.or,'la même clé une deuxième fois : « Tu as déjà utilisé cette clé. » (aucune transaction)');
ok(await p.evaluate(()=>__db['passCles/MIDASAAAAA'].n===4),'… le serveur ne compte rien de plus');

/* ── 5. Déjà prise au serveur, que ton Pass ne connaît pas (une écriture perdue) : la récompense est rendue ── */
E0=await etat();
R=await cle('THESEE-RENDU');E=await etat();
ok(E.dr===E0.dr+700&&E.cles.THESEERENDU>0,'une clé déjà prise par toi au serveur, inconnue de ton Pass : ses 700 Mint’or te sont rendus ('+R.m+')');
ok(await p.evaluate(()=>__db['passCles/THESEERENDU'].n===1),'… sans compter un usage de plus');
R=await cle('THESEE-RENDU');ok(R.m==='Tu as déjà utilisé cette clé.','… et une seule fois');

/* ── 6. La récompense assainie : jamais d'alpha, des plafonds ── */
E0=await etat();
await cle('DELPHES-TRICH');E=await etat();
ok(E.dr===E0.dr+20000&&E.g===E0.g&&!('inconnu' in E.co),'une clé trafiquée ({dr: 999 999, g: 5 000, co inconnu}) : 20 000 Mint’or au plus, aucun alpha, aucun coffre inconnu');
E0=await etat();
await cle('CNOSSOS-MAXI5');E=await etat();
ok(E.co.minotaure===(E0.co.minotaure||0)+5,'40 coffres du Minotaure demandés : 5 au plus');
E0=await etat();
R=await cle('icare obj23');E=await etat();
ok(E.inv===E0.inv+1||E.dr>E0.dr,'une clé qui donne un objet (Égée liquide) : dans ton trésor ('+R.m+')');
R=await p.evaluate(()=>psEtat().tx.slice(0,6).map(t=>psTxLib(t)));
ok(R.some(l=>/^Clé secrète ICARE-OBJ23$/.test(l)),'le Grand Livre : « Clé secrète ICARE-OBJ23 »');
// une clé vers un objet qui reste à ceux qui le gagnent (la piste, le treizième travail, le départ) : elle n'ouvre rien
E0=await etat();
R=await cle('ARGOS-PISTE');E=await etat();
ok(R.m==='Cette clé n’ouvre plus rien.'&&E.inv===E0.inv&&E.dr===E0.dr&&!E.cles.ARGOSPISTE&&await p.evaluate(()=>__db['passCles/ARGOSPISTE'].n===0&&!psEtat().inv['t-heracles']),
  'une clé vers « Héraclès du Labyrinthe » (le treizième travail) : « Cette clé n’ouvre plus rien. », rien n’est donné ni compté');

/* ── 7. Sans la règle « passCles » ── */
await p.evaluate(()=>{window.__passClesKo=true});
E0=await etat();
R=await cle('HERMES-2DR34');E=await etat();
ok(R.m==='Les clés secrètes ne sont pas encore ouvertes.','sans la règle : « Les clés secrètes ne sont pas encore ouvertes. »');
ok(E.dr===E0.dr&&!E.cles.HERMES2DR34&&await p.evaluate(()=>__db['passCles/HERMES2DR34'].n===0),'… rien n’est donné ni compté');
await p.evaluate(()=>{window.__passClesKo=false});
R=await cle('HERMES-2DR34');E=await etat();
ok(E.dr===E0.dr+1500,'la règle publiée : la même clé donne ses 1 500 Mint’or');

/* ── 8. Le panneau d'admin : seulement pour un admin ── */
ok(await p.evaluate(()=>!document.getElementById('psk-adm')),'un membre ne voit pas le panneau des clés');
await p.evaluate(()=>{currentUser.email='hichemgff@gmail.com';PSK.liste=null;psOnglet('coffres')});
await p.waitForFunction(()=>PSK.liste!==null||PSK.ko,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(300);
R=await p.evaluate(()=>{const a=document.getElementById('psk-adm');return {a:!!a,ss:!!(a&&a.matches('.settings-section')),t:a&&a.querySelector('.settings-section-title').textContent,
  ch:a?a.querySelectorAll('.pf-champ').length:0,b:a?[...a.querySelectorAll('.settings-btn')].map(x=>x.textContent):[],n:a?a.querySelectorAll('.psk-li').length:0,
  l:(a&&a.querySelector('.psk-li')||{}).textContent||'',seg:a?a.querySelectorAll('[role=radiogroup]').length:0,gold:a?a.querySelectorAll('.settings-btn-primary').length:0}});
ok(R.a&&R.ss&&R.t==='Les clés secrètes · admin'&&R.ch>=4&&R.seg>=3,'un admin : « Les clés secrètes · admin », les composants de Mon profil (settings-section, pf-champ), trois sélecteurs');
ok(R.n===9,'la liste des clés ('+R.n+')');
R=await p.evaluate(()=>[...document.querySelectorAll('#psk-adm .psk-li')].map(x=>x.textContent).find(t=>/MIDAS-AAAAA/.test(t))||'');
ok(/MIDAS-AAAAA.*Coffre de Midas · 4 \/ 50 · jusqu’au /.test(R),'une ligne : « '+R.replace(/CopierSupprimer$/,'')+' »');
ok(await p.evaluate(()=>[...document.querySelectorAll('#ps .ps-or,#ps .settings-btn-primary')].filter(e=>{if(!e.getClientRects().length||e.closest('[hidden]'))return false;const r=e.getBoundingClientRect();return r.bottom>0&&r.top<innerHeight}).length)<=1,'une seule capsule d’or à l’écran (« Tout réclamer »)');
{const a=await p.$('#psk-adm');if(a)await a.screenshot({path:S+'shots/passcles_admin_'+W+(clair?'_clair':'')+'.png'})}
// créer une clé : un coffre de Midas, 50 traders, 30 jours (les choix par défaut)
let n0=await p.evaluate(()=>Object.keys(__db).filter(k=>k.startsWith('passCles/')).length);
await p.click('#psk-creer');await p.waitForFunction(()=>!PSK.admOcc,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(300);
R=await p.evaluate(()=>{const c=PSK.cree, d=c&&__db['passCles/'+c.id];return {id:c&&c.id,d,aff:(document.querySelector('#psk-adm .psk-cree .psk-code')||{}).textContent,n:Object.keys(__db).filter(k=>k.startsWith('passCles/')).length,now:Date.now()}});
ok(/^(ARIANE|HERMES|MIDAS|ICARE|THESEE|ARGOS|DELPHES|OLYMPE|CNOSSOS|PLOUTOS)[A-HJ-NP-Z2-9]{5}$/.test(R.id||'')&&R.n===n0+1,'créer : un code tiré au sort, un mot du mythe et cinq lettres ou chiffres ('+R.id+')');
ok(R.aff===(R.id||'').replace(/^(ARIANE|HERMES|MIDAS|ICARE|THESEE|ARGOS|DELPHES|OLYMPE|CNOSSOS|PLOUTOS)/,'$1-'),'… montré « '+R.aff+' »');
ok(R.d&&Object.keys(R.d).sort().join()==='cree,fin,max,n,note,par,pris,r'&&R.d.n===0&&Object.keys(R.d.pris).length===0&&R.d.max===50&&Number.isInteger(R.d.max)&&Number.isInteger(R.d.fin)
  &&JSON.stringify(R.d.r)==='{"co":"or","n":1}'&&Math.abs(R.d.fin-(R.now+30*864e5))<180e3&&R.d.par==='hichemgff@gmail.com','… le document que la règle accepte (r, max, n = 0, fin, pris vide, cree, par, note)');
// des Mint’or, au clavier : le sélecteur « Ce qu'elle donne »
await p.focus('#psk-genre [aria-checked=true]');await p.keyboard.press('ArrowLeft');await p.waitForTimeout(250);
R=await p.evaluate(()=>({g:PSK.adm.genre,f:document.activeElement&&document.activeElement.closest('#psk-genre')&&document.activeElement.textContent,dr:!!document.getElementById('psk-dr')}));
ok(R.g==='dr'&&R.f==='Mint’or'&&R.dr,'← dans « Ce qu’elle donne » : Mint’or, le focus reste, le champ des Mint’or paraît');
// un champ de l'admin, la page redessinée pendant qu'on écrit (relecture du lot 2 : « 12 », un dessin, « 34 » donnaient « 3412 »)
await p.fill('#psk-dr','');await p.keyboard.type('12');
await p.evaluate(()=>{document.getElementById('ps-corps').dataset.h='';psMajVue()});
await p.keyboard.type('34');
R=await p.evaluate(()=>({v:document.getElementById('psk-dr').value,f:document.activeElement&&document.activeElement.id}));
ok(R.v==='1234'&&R.f==='psk-dr','un champ de l’admin, la page redessinée pendant qu’on écrit : le curseur reste (« '+R.v+' »)');
await p.fill('#psk-dr','30000');await p.click('#psk-creer');await p.waitForTimeout(300);
R=await p.evaluate(()=>({m:document.getElementById('psk-msg').textContent,n:Object.keys(__db).filter(k=>k.startsWith('passCles/')).length}));
ok(/Des Mint’or : un nombre de 1 à 20\s000/.test(R.m)&&R.n===n0+1,'30 000 Mint’or : refusé (« '+R.m+' »), rien n’est créé ('+R.n+' clés, '+(n0+1)+' attendues)');
await p.fill('#psk-dr','2500');await p.fill('#psk-max','3');
await p.click('#psk-val [role=radio]:nth-child(2)');await p.waitForTimeout(200);
await p.click('#psk-creer');await p.waitForFunction(()=>!PSK.admOcc,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(300);
R=await p.evaluate(()=>{const c=PSK.cree, d=c&&__db['passCles/'+c.id];return {r:d&&JSON.stringify(d.r),max:d&&d.max,fin:d&&d.fin,now:Date.now()}});
ok(R.r==='{"dr":2500}'&&R.max===3&&Math.abs(R.fin-(R.now+7*864e5))<180e3,'2 500 Mint’or, 3 traders, 7 jours : la clé le dit');
// un objet : seulement les objets échangeables (ni la piste, ni le treizième travail, ni le départ), cherché par son nom
await p.click('#psk-genre [role=radio]:nth-child(3)');await p.waitForTimeout(250);
R=await p.evaluate(()=>{const ids=[...document.querySelectorAll('#psk-objs [role=radio]')].map(b=>((b.getAttribute('onclick')||'').match(/'o','([^']+)'/)||[])[1]);
  const lie=id=>!PS_OBJ[id]||!!PS_OBJ[id].excl||!!PS_OBJ[id].depart;
  return {n:ids.length,att:Object.keys(PS_OBJ).filter(id=>!lie(id)).length,lies:ids.filter(lie),def:PSK.adm.o,defLie:lie(PSK.adm.o),coche:((document.querySelector('#psk-objs [aria-checked=true]')||{}).textContent||'')}});
ok(R.n===R.att&&!R.lies.length&&R.def&&!R.defLie&&R.def!=='c-minotaure'&&R.def!=='t-heracles',
  'le panneau ne propose que les objets échangeables ('+R.n+') : ni Cyber-Minotaure de la piste, ni Héraclès du Labyrinthe, ni un objet de départ (coché : '+R.coche+')');
R=await p.evaluate(async()=>{const nb=()=>Object.keys(__db).filter(k=>k.startsWith('passCles/')).length, n0=nb();PSK.adm.o='t-heracles';await pskCreer();return {m:PSK.admMsg,n:nb()-n0}});
ok(R.m==='Choisis un objet.'&&R.n===0,'créer une clé vers un objet de la piste : refusé (« '+R.m+' »), rien n’est créé');
await p.fill('#psk-q','égée');await p.waitForTimeout(200);
R=await p.evaluate(()=>[...document.querySelectorAll('#psk-objs [role=radio]')].map(b=>b.querySelector('b').textContent));
ok(R.length>=1&&R.every(t=>/égée/i.test(t)),'chercher un objet : « égée » ('+R.join(', ')+')');
await p.click('#psk-objs [role=radio]:last-child');await p.waitForTimeout(200);
const oid=await p.evaluate(()=>PSK.adm.o);
await p.click('#psk-creer');await p.waitForFunction(()=>!PSK.admOcc,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(300);
R=await p.evaluate(()=>{const c=PSK.cree, d=c&&__db['passCles/'+c.id];return d&&JSON.stringify(d.r)});
ok(R===JSON.stringify({o:oid})&&/égée/i.test(await p.evaluate(o=>psObjet(o).nom,oid)),'une clé qui donne un objet ('+R+')');
// copier
await p.evaluate(()=>{window.__copie='';try{Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>{window.__copie=t}},configurable:true})}catch(e){}});
await p.click('#psk-adm .psk-cree .settings-btn');await p.waitForTimeout(250);
R=await p.evaluate(()=>({c:window.__copie,id:PSK.cree.id}));
ok(R.c===R.id.replace(/^(ARIANE|HERMES|MIDAS|ICARE|THESEE|ARGOS|DELPHES|OLYMPE|CNOSSOS|PLOUTOS)/,'$1-'),'« Copier » : « '+R.c+' »');
// supprimer, avec la fenêtre de l'app (jdConfirmer)
const sup=await p.evaluate(()=>PSK.cree.id);
await p.evaluate(id=>{const li=[...document.querySelectorAll('#psk-adm .psk-li')].find(x=>x.textContent.indexOf(id.replace(/^(ARIANE|HERMES|MIDAS|ICARE|THESEE|ARGOS|DELPHES|OLYMPE|CNOSSOS|PLOUTOS)/,'$1-'))>=0);li.querySelector('.psk-sup').click()},sup);
await p.waitForSelector('.jda-ov .jda-ok',{timeout:4000}).catch(()=>{});
R=await p.evaluate(()=>({t:(document.querySelector('.jda-ov .jda-t')||{}).textContent,ok:(document.querySelector('.jda-ov .jda-ok')||{}).textContent}));
ok(/^Supprimer la clé [A-Z]+-[A-Z0-9]{5} \?$/.test(R.t||'')&&R.ok==='Supprimer','« Supprimer » demande dans la fenêtre de l’app (« '+R.t+' »)');
await p.click('.jda-ov .jda-ok');await p.waitForTimeout(500);
R=await p.evaluate(id=>({db:!!__db['passCles/'+id],li:[...document.querySelectorAll('#psk-adm .psk-li')].length}),sup);
ok(!R.db,'… la clé est effacée');
await controle('le panneau d’admin');
// sans la règle : la liste et la création le disent
await p.evaluate(()=>{window.__passClesKo=true;PSK.liste=null;PSK.ko='';psOnglet('coffres')});
await p.waitForFunction(()=>PSK.ko,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(250);
R=await p.evaluate(()=>(document.getElementById('psk-liste')||{}).textContent);
ok(/publie la règle « passCles »/.test(R||''),'sans la règle, la liste le dit ('+R+')');
await p.click('#psk-creer');await p.waitForTimeout(400);
R=await p.evaluate(()=>document.getElementById('psk-msg').textContent);
ok(/n’est pas publiée/.test(R),'… la création aussi (« '+R+' »)');
// la règle publiée entre-temps : « Réessayer » relit la liste tout de suite (sans recharger la page), le focus reste dans le panneau
await p.evaluate(()=>{window.__passClesKo=false});
await p.click('#psk-liste .psk-relire');
await p.waitForFunction(()=>!PSK.ko&&PSK.liste!==null&&!PSK.charge,null,{timeout:6000}).catch(()=>{});await p.waitForTimeout(250);
R=await p.evaluate(()=>({n:document.querySelectorAll('#psk-adm .psk-li').length,f:!!(document.activeElement&&document.activeElement.closest&&document.activeElement.closest('#psk-adm'))}));
ok(R.n>0&&R.f,'« Réessayer » : la liste revient ('+R.n+' clés), le focus reste dans le panneau');
await p.evaluate(()=>{window.__passClesKo=false;currentUser.email='tom@jedusor.fr';psOnglet('coffres')});await p.waitForTimeout(300);
ok(await p.evaluate(()=>!document.getElementById('psk-adm')),'redevenu membre : plus de panneau');

/* ── 9. Le mode clair, la fin ── */
if(clair){R=await p.evaluate(()=>{const v=getComputedStyle(document.getElementById('ps-cofd-v')).backgroundColor, s=getComputedStyle(document.querySelector('#ps .ps-cle')).backgroundColor, i=getComputedStyle(document.getElementById('ps-cle-in')).color;
  const lum=c=>{const m=c.match(/[\d.]+/g).map(Number);return (m[0]*.3+m[1]*.59+m[2]*.11)};return {v:lum(v),i:lum(i),vs:v}});
  ok(R.v<40,'en clair, la vitrine reste sombre ('+R.vs+')');ok(R.i<90,'en clair, la clé s’écrit en sombre sur le verre clair')}
ok(natives===0,'aucune boîte native ('+natives+')');
const e=errs.filter(x=>!/favicon|ERR_|net::/.test(x));ok(!e.length,'aucune erreur'+(e.length?' ('+e.slice(0,3).join(' | ')+')':''));
await fin();
