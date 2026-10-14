// La barre du haut : menu du compte (survol, clic, clavier) et notifications.
//   node barre.mjs [largeur hauteur]
import {ouvrir,empireGros,S} from './base.mjs';
const W=+(process.argv[2]||1440), H=+(process.argv[3]||900), M=W<700?'m':'d';
const {p,errs,fin}=await ouvrir(8392,W,H,false);
const shot=async(n)=>p.screenshot({path:S+'shots/barre-'+M+'-'+n+'.png'});
let natives=0; p.on('dialog',d=>{natives++;d.dismiss()});
// La vraie sauvegarde (avec la pastille « Enregistré »), que empireGros remplace.
await p.evaluate(()=>{window.__sv=window.saveUserData});
await empireGros(p);
await p.evaluate(()=>{window.saveUserData=window.__sv});
await p.evaluate(()=>{
  const db={}; window.__db=db; const cle=a=>a.filter(x=>typeof x==='string').join('/');
  const moi='moi';
  db['public/moi']={pseudo:'Eyniss',suivis:[]};
  db['public/u1']={pseudo:'Nora',suivis:['moi']};
  db['public/u2']={pseudo:'Sami',suivis:[]};
  db['posts/p1']={uid:'moi',pseudo:'Eyniss',texte:'Belle séance sur NQ ce matin',cree:Date.now()-3600e3,votes:{u1:1},nCom:1};
  db['reports/r1']={pid:'p1',uid:'u2',raison:'test',cree:Date.now()};
  window.fbDb={};
  window.fbFns=Object.assign({},window.fbFns||{},{collection:(_,...a)=>({path:cle(a)}),doc:(_,...a)=>({path:cle(a)}),
    query:(c)=>({path:c.path}),orderBy:()=>0,limit:()=>0,
    async getDocs(q){const pre=q.path+'/',l=[];Object.keys(db).forEach(k=>{if(k.startsWith(pre)&&!k.slice(pre.length).includes('/'))l.push([k.slice(pre.length),db[k]])});
      return {forEach:f=>l.forEach(([id,v])=>f({id,data:()=>JSON.parse(JSON.stringify(v))}))}},
    async getDoc(d){const v=db[d.path];return {exists:()=>!!v,data:()=>v}},async setDoc(d,v){db[d.path]=JSON.parse(JSON.stringify(v))}});
  currentUser={uid:moi,email:'eyniss.bouzned@gmail.com'};
  const d=getUserData(); d.social={pseudo:'Eyniss',visible:true}; d.profil={prenom:'Eyniss',nom:'Bouzned'};
  window.logout=()=>{window.__sortie=1};
  if(typeof profilMajHud==='function')profilMajHud();
  openPhase('challenge');
});
await p.waitForTimeout(600);
console.log('barre :',await p.evaluate(()=>[...document.querySelectorAll('.hud-status > *')].filter(e=>e.offsetWidth).map(e=>e.className||e.id).join(' | ')));
console.log('anciens boutons :',await p.evaluate(()=>!!document.querySelector('.hud-settings-btn')+' / '+!!document.querySelector('.hud-status button[onclick="logout()"]')));
await shot('1-barre');
// Le premier relevé prend la photo de l'existant : aucune notification
await p.evaluate(()=>notifRafraichir()); await p.waitForTimeout(300);
console.log('premier relevé :',await p.evaluate(()=>notifNonLues()+' non lue(s), init='+getUserData().notifs.init));
// Il se passe des choses : un respect, un commentaire, un abonné, un signalement, une demande (profil privé)
await p.evaluate(()=>{__db['posts/p1'].votes.u2=1;__db['posts/p1'].nCom=3;__db['public/u2'].suivis=['moi'];__db['reports/r2']={pid:'p1'};
  __db['public/u3']={pseudo:'Ines',suivis:['moi']};const d=getUserData();d.social.prive=true;d.social.autorises=['u1','u2']});
await p.evaluate(()=>notifRafraichir()); await p.waitForTimeout(300);
console.log('après :',await p.evaluate(()=>notifNonLues()+' non lue(s) · badge « '+document.getElementById('hud-notif-n').textContent+' » visible='+!document.getElementById('hud-notif-n').hidden));
await p.click('#hud-notif'); await p.waitForTimeout(900);
console.log('liste :',await p.evaluate(()=>[...document.querySelectorAll('#hud-notif-pop .ntf-txt')].map(e=>e.textContent).join(' | ')));
console.log('« Enregistré » à l\'ouverture :',await p.evaluate(()=>{const i=document.querySelector('.v2-ile.on'),v=document.querySelector('.v2-save.on');return !!(i&&/Enregistr/.test(i.textContent))||!!(v&&/Enregistr/.test(v.textContent))}));
console.log('badge après ouverture :',await p.evaluate(()=>document.getElementById('hud-notif-n').hidden?'éteint':document.getElementById('hud-notif-n').textContent));
await shot('2-notifications');
await p.click('#hud-notif-pop .ntf-act .ok'); await p.waitForTimeout(400);
console.log('demande acceptée :',await p.evaluate(()=>(getUserData().social.autorises||[]).includes('u3')));
await p.keyboard.press('Escape'); await p.waitForTimeout(150);
// ── Les notifications au style d'Apple (14 octobre 2026) : pastille rouge, bulles sur le côté, annonces ──
const ok=(c,m)=>{console.log((c?'OK   ':'ÉCHEC ')+m);if(!c)process.exitCode=1};
await p.evaluate(()=>{__db['public/u4']={pseudo:'Léa',suivis:['moi']}});
await p.evaluate(()=>notifRafraichir()); await p.waitForTimeout(800);
const pas=await p.evaluate(()=>{const b=document.getElementById('hud-notif-n'),c=getComputedStyle(b);return {txt:b.textContent,vis:!b.hidden,bg:c.backgroundColor,col:c.color}});
ok(pas.vis&&pas.bg==='rgb(255, 69, 58)'&&pas.col==='rgb(255, 255, 255)','la pastille de la cloche : le rouge des badges d’Apple, chiffre blanc ('+JSON.stringify(pas)+')');
const bul=await p.evaluate(()=>{const e=document.querySelector('#ntf-banc .ntf-bul');if(!e)return null;const r=e.getBoundingClientRect();
  return {t:e.querySelector('.ntf-l1 b').textContent,x:e.querySelector('.ntf-txt').textContent,droite:Math.round(innerWidth-r.right),haut:Math.round(r.top),w:Math.round(r.width),icone:!!e.querySelector('.ntf-ic .ntf-app.mini')}});
// (le profil est privé à ce stade du test : Léa arrive en demande d'abonnement)
ok(bul&&/^(Nouvel abonné|Demande d’abonnement)$/.test(bul.t)&&/Léa/.test(bul.x)&&bul.icone,'une nouvelle notification arrive en bulle, avec la photo du trader et le taureau en badge ('+JSON.stringify(bul)+')');
if(W>640)ok(bul&&bul.droite<=20&&bul.haut>=56,'… sur le côté droit, sous la barre du haut');
else ok(bul&&bul.haut>=50&&bul.w>=W-20,'… sur toute la largeur, sous la barre du haut, au téléphone');
await shot('4-bulle');
if(W>640){await p.hover('#ntf-banc .ntf-bul');await p.waitForTimeout(6800);
  ok(await p.evaluate(()=>!!document.querySelector('#ntf-banc .ntf-bul:not(.sort)')),'le survol retient la bulle');
  await p.mouse.move(10,H-10);}
await p.waitForTimeout(6900);
ok(await p.evaluate(()=>!document.querySelector('#ntf-banc .ntf-bul')),'la bulle s’en va seule après six secondes');
await p.evaluate(()=>notifBulle({id:'x1',t:'signal',n:1,ts:Date.now()}));await p.waitForTimeout(700);
await p.hover('#ntf-banc .ntf-bul');await p.click('#ntf-banc .ntf-bul .ntf-x');await p.waitForTimeout(600);
ok(await p.evaluate(()=>!document.querySelector('#ntf-banc .ntf-bul')),'sa croix la ferme');
await p.evaluate(()=>notifBulle({id:'x2',t:'signal',n:1,ts:Date.now()}));await p.waitForTimeout(700);
await p.click('#ntf-banc .ntf-bul .ntf-b');await p.waitForTimeout(500);
ok(await p.evaluate(()=>!document.querySelector('#ntf-banc .ntf-bul')&&document.querySelector('.view.active,#view-admin.active')&&/admin/.test(document.querySelector('.view.active').id)),'un clic sur la bulle mène où elle dit (le signalement → l’admin)');
await p.evaluate(()=>switchView('home'));
// Les annonces : un agenda simulé (une annonce forte dans 10 min, une autre dans 1 h 40, une européenne)
const now=Date.now();
await p.route(/\/api\/agenda/,r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({evts:[
  {id:'a1',titre:'CPI m/m',pays:'USD',ts:now+10*60000,impact:'High'},{id:'a2',titre:'Core CPI m/m',pays:'USD',ts:now+10*60000,impact:'High'},
  {id:'a3',titre:'Retail Sales m/m',pays:'USD',ts:now+100*60000,impact:'High'},{id:'a4',titre:'German ZEW Economic Sentiment',pays:'EUR',ts:now+30*60000,impact:'High'}],sem:[{de:'2000-01-01',a:'2100-12-31'}]})}));
await p.evaluate(()=>{NTF_AG.t=0;NTF_AG.charge=false;getUserData().notifs.nv={};document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove());ntfAgenda()});
await p.waitForTimeout(1500);
const an=await p.evaluate((now)=>{const L=getUserData().notifs.liste,P=ntfParis(now),j=new Date(P.iso+'T12:00:00Z').getUTCDay();
  return {jour:L.some(x=>x.t==='news-jour'),avant:L.find(x=>x.t==='news-avant'),bulles:[...document.querySelectorAll('#ntf-banc .ntf-bul .ntf-l1 b')].map(b=>b.textContent),
    memeJour:ntfParis(now+100*60000).iso===P.iso&&ntfParis(now+10*60000).iso===P.iso,semaine:j>=1&&j<=5,eur:L.some(x=>/ZEW/.test(JSON.stringify(x.ev||'')))}},now);
if(an.memeJour){
  ok(!!an.avant&&an.avant.ev.length===2&&an.bulles.some(t=>/^Annonce à \d\d:\d\d$/.test(t)),'un quart d’heure avant : « Annonce à … », les deux annonces de la même minute ensemble ('+an.bulles.join(' · ')+')');
  ok(!an.semaine||an.jour,'le jour même : « Jour d’annonces » (il reste une annonce plus tard)');
  ok(!an.eur,'seules les annonces américaines à fort impact');
}else console.log('(annonces : sans objet si près de minuit)');
await shot('5-annonces');
await p.click('#hud-notif'); await p.waitForTimeout(800);
const ce=await p.evaluate(()=>[...document.querySelectorAll('#hud-notif-pop .ntf-i .ntf-l1 b')].map(b=>b.textContent));
ok(ce.length>=3&&(!an.memeJour||ce.some(t=>/^Annonce à/.test(t))),'le centre de notifications : une carte par notification ('+ce.slice(0,6).join(' · ')+')');
ok(await p.evaluate(()=>!document.querySelector('#ntf-banc .ntf-bul')),'ouvrir la cloche range les bulles');
await shot('6-centre');
const avantRetrait=ce.length;
await p.hover('#hud-notif-pop .ntf-i:not(.dem)');await p.click('#hud-notif-pop .ntf-i:not(.dem) .ntf-x');await p.waitForTimeout(500);
ok(await p.evaluate(()=>document.querySelectorAll('#hud-notif-pop .ntf-i').length)===avantRetrait-1,'la croix d’une carte retire cette notification');
await p.keyboard.press('Escape'); await p.waitForTimeout(150);
// Mon profil → Préférences : couper les annonces
await p.evaluate(()=>openSettings());await p.waitForTimeout(700);
const sw=p.locator('#pf-s-pref .pf-sw[aria-label="Annonces économiques"]');
ok(await sw.count()===1&&await sw.getAttribute('aria-checked')==='true','Mon profil : l’interrupteur « Annonces économiques », allumé par défaut');
await sw.click();await p.waitForTimeout(200);
const coupe=await p.evaluate(()=>{const N=getUserData().notifs,n0=N.liste.length;N.nv={};notifAnnonces();return {off:N.annonces===false,meme:N.liste.length===n0}});
ok(coupe.off&&coupe.meme,'coupées, les annonces ne notifient plus rien');
await sw.click();await p.waitForTimeout(200);
await p.evaluate(()=>{try{closeSettings()}catch(e){}document.querySelectorAll('.settings-overlay.active').forEach(x=>x.classList.remove('active'))});
await p.evaluate(()=>document.querySelectorAll('#ntf-banc .ntf-bul').forEach(e=>e.remove()));
// Le menu du compte au survol
if(W>=760){await p.hover('#hud-moi-b'); await p.waitForTimeout(300);
  console.log('survol → menu :',await p.evaluate(()=>!document.getElementById('hud-moi-pop').hidden));
  await p.mouse.move(W/2,H/2); await p.waitForTimeout(500);
  console.log('quitter → fermé :',await p.evaluate(()=>document.getElementById('hud-moi-pop').hidden));}
await p.click('#hud-moi-b'); await p.waitForTimeout(900);
console.log('menu :',await p.evaluate(()=>[...document.querySelectorAll('#hud-moi-pop button')].map(b=>b.textContent).join(' / ')+' · '+document.querySelector('.hud-moi-t').textContent));
await shot('3-menu');
await p.click('#hud-moi-pop button:has-text("Mon profil")'); await p.waitForTimeout(400);
console.log('Mon profil ouvert :',await p.evaluate(()=>!!document.querySelector('.settings-overlay.active, #settings-overlay.active')));
await p.evaluate(()=>{try{closeSettings()}catch(e){}document.querySelectorAll('.settings-overlay.active').forEach(x=>x.classList.remove('active'))});
await p.click('#hud-moi-b'); await p.waitForTimeout(200);
await p.click('#hud-moi-pop button:has-text("Déconnexion")'); await p.waitForTimeout(200);
console.log('déconnexion appelée :',await p.evaluate(()=>!!window.__sortie));
// La page passe en arrière-plan ou se ferme moins de 400 ms après une saisie : l'écriture retenue part tout de suite
const vide=await p.evaluate(async()=>{let n=0;const s=window.fbFns.setDoc;window.fbFns.setDoc=async function(d,v){if(/^users\//.test(d.path))n++;return s.apply(this,arguments)};
  saveUserData(getUserData());await new Promise(r=>setTimeout(r,50));const avant=n;
  window.dispatchEvent(new Event('pagehide'));await new Promise(r=>setTimeout(r,50));const apres=n;
  await new Promise(r=>setTimeout(r,600));window.fbFns.setDoc=s;return {avant,apres,fin:n}});
console.log('page quittée → écritures : '+JSON.stringify(vide));
if(!(vide.avant===0&&vide.apres===1&&vide.fin===1)){console.log('ÉCHEC la dernière saisie attendait encore l’anti-rebond quand la page se fermait');process.exitCode=1}
// Une écriture que Firestore refuse (document trop gros, champ invalide…) : l'île et la pastille le disent,
// au lieu d'un « Enregistré » (l'écriture part 400 ms après l'appel, qui a déjà répondu).
await p.evaluate(()=>{const s=window.fbFns.setDoc;window.fbFns.setDoc=async function(d,v){if(/^users\//.test(d.path))throw new Error('refusée');return s.apply(this,arguments)}});
await p.keyboard.press('Shift');
await p.evaluate(()=>{saveUserData(getUserData())});await p.waitForTimeout(1200);
const refus=await p.evaluate(()=>{const i=document.querySelector('.v2-ile.on'),v=document.querySelector('.v2-save.on');return {ile:i?i.textContent:'',pastille:v?v.textContent:''}});
console.log('écriture refusée → « '+refus.ile+' » / « '+refus.pastille+' »');
if(!/Échec/.test(refus.ile)||!/Échec/.test(refus.pastille)){console.log('ÉCHEC l’écriture refusée ne se voit pas');process.exitCode=1}
// (le « Save error » de cette écriture refusée est voulu)
for(let i=errs.length-1;i>=0;i--)if(/Save error/.test(errs[i]))errs.splice(i,1);
console.log('fenêtres natives :',natives);
console.log('erreurs :',errs.length?errs.join('\n'):'aucune');
await fin();
